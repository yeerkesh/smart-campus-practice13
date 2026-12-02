// explain.js — optional "Explain availability" feature.
// The deterministic checker (availability.js) stays authoritative: this module
// only produces human-readable text and NEVER decides availability or changes
// bookings. The adapter is behind a tiny interface so a real server-side LLM
// adapter can replace the mock later. No network calls, no API keys.

export const REASON_CODES = ["AVAILABLE", "OVERLAP_BOOKING", "ROOM_BLOCKED", "INVALID_TIME", "PAST_TIME"];
export const EXPLAIN_TIMEOUT_MS = 3000;
const MAX_LABEL_LENGTH = 20;
const MAX_EXPLANATION_LENGTH = 200;
const MAX_SENTENCES = 2;

// ---- Adapter interface -----------------------------------------------------
// explainViaAdapter(input) -> Promise<{ explanation: string }>
// The mock builds text ONLY from the structured input; it ignores any free-text
// content the user may have smuggled into the fields.
export const mockAdapter = {
  source: "mock",
  async explain(input) {
    return { explanation: buildMockExplanation(input) };
  },
};

function buildMockExplanation({ roomLabel, reasonCode }) {
  // roomLabel is escaped into plain text: only its general shape is echoed back.
  const label = String(roomLabel);
  switch (reasonCode) {
    case "AVAILABLE":
      return `The selected time range is free for ${label}, so the room can be booked right away.`;
    case "OVERLAP_BOOKING":
      return `${label} already has a booking that overlaps the selected time range, so it is unavailable then.`;
    case "ROOM_BLOCKED":
      return `${label} is currently blocked and cannot be booked for any time range.`;
    case "INVALID_TIME":
      return `The selected time range is not a valid booking range for ${label}.`;
    case "PAST_TIME":
      return `The selected time range for ${label} lies in the past, so it cannot be booked.`;
    default:
      throw new Error("unknown reason code");
  }
}

// ---- Input validation (system boundary: user input) ------------------------
export function validateExplainInput(input) {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, error: "malformed input" };
  }
  const { roomLabel, start, end, isAvailable, reasonCode } = input;

  if (typeof roomLabel !== "string" || roomLabel.length === 0 || roomLabel.length > MAX_LABEL_LENGTH) {
    return { ok: false, error: "invalid room label" };
  }
  if (typeof start !== "string" || typeof end !== "string" || !isValidIsoRange(start, end)) {
    return { ok: false, error: "invalid time range" };
  }
  if (typeof isAvailable !== "boolean") {
    return { ok: false, error: "invalid availability flag" };
  }
  if (!REASON_CODES.includes(reasonCode)) {
    return { ok: false, error: "unknown reason code" };
  }
  // isAvailable must agree with reasonCode
  const impliedAvailable = reasonCode === "AVAILABLE";
  if (impliedAvailable !== isAvailable) {
    return { ok: false, error: "reason code contradicts availability" };
  }
  return { ok: true };
}

function isValidIsoRange(start, end) {
  // Only parseability is enforced here: a reversed range is still a legitimate
  // INVALID_TIME request and must reach the adapter.
  return !Number.isNaN(Date.parse(start)) && !Number.isNaN(Date.parse(end));
}

// ---- Output validation (system boundary: model output is untrusted) --------
// Allowed digits: only digits from the input fields themselves (times, room
// label) may appear. Any other number (e.g. invented booking details) fails.
export function validateExplanation(output, input) {
  if (typeof output !== "string" || output.trim().length === 0) {
    return { ok: false, error: "explanation is not a non-empty string" };
  }
  if (output.length > MAX_EXPLANATION_LENGTH) {
    return { ok: false, error: "explanation too long" };
  }
  if (countSentences(output) > MAX_SENTENCES) {
    return { ok: false, error: "too many sentences" };
  }
  if (hasUnexpectedNumbers(output, input)) {
    return { ok: false, error: "explanation contains numbers not present in the input" };
  }
  // Availability must not be contradicted. Negation-aware check: "not available"
  // agrees with isAvailable=false; affirmative opposite-status wording (including
  // synonyms like free/open/taken/occupied/booked) contradicts it.
  const text = output.toLowerCase();
  const negatedAvailable = /(^|\W)not\s+available(\W|$)/.test(text);
  // an "available"/"free" occurrence that is not part of a negated phrase
  const affirmativeAvailable =
    /(^|\W)(available|free|open)(\W|$)/.test(text) && !negatedAvailable && !/\bunavailable\b/.test(text);
  const affirmativeBookable =
    /(^|\W)(can be booked|you may book|available for booking)(\W|$)/.test(text) && !negatedAvailable;
  if (input.isAvailable) {
    const saysUnavailable =
      /\bunavailable\b/.test(text) ||
      negatedAvailable ||
      /(^|\W)(taken|occupied|blocked|not\s+free)(\W|$)/.test(text);
    if (saysUnavailable) return { ok: false, error: "explanation contradicts availability" };
  } else {
    if (affirmativeAvailable || affirmativeBookable) {
      return { ok: false, error: "explanation contradicts availability" };
    }
  }
  return { ok: true };
}

function countSentences(text) {
  return text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
}

function hasUnexpectedNumbers(text, input) {
  const numbersInText = text.match(/\d+/g) ?? [];
  const allowed = new Set([
    ...(String(input.start).match(/\d+/g) ?? []),
    ...(String(input.end).match(/\d+/g) ?? []),
    ...(String(input.roomLabel).match(/\d+/g) ?? []),
  ]);
  return numbersInText.some((n) => !allowed.has(n));
}

// ---- Deterministic fallback (failure path, requirement 7) ------------------
export function fallbackExplanation(reasonCode) {
  switch (reasonCode) {
    case "AVAILABLE":
      return "Explanation is temporarily unavailable. The deterministic check remains authoritative: the time range is available.";
    case "OVERLAP_BOOKING":
      return "Explanation is temporarily unavailable. The deterministic check remains authoritative: the time range overlaps an existing booking.";
    case "ROOM_BLOCKED":
      return "Explanation is temporarily unavailable. The deterministic check remains authoritative: the room is blocked.";
    case "INVALID_TIME":
      return "Explanation is temporarily unavailable. The deterministic check remains authoritative: the time range is invalid.";
    case "PAST_TIME":
      return "Explanation is temporarily unavailable. The deterministic check remains authoritative: the time range is in the past.";
    default:
      return "Explanation is temporarily unavailable. The deterministic check remains authoritative.";
  }
}

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("explanation timed out")), ms);
  });
  return { result: Promise.race([promise, timeout]), cancel: () => clearTimeout(timer) };
}

// ---- Public entry point ----------------------------------------------------
// Returns { source: "mock" | "llm" | "fallback", explanation: string }.
// Never throws: every adapter failure degrades to the deterministic fallback.
export async function explainAvailability(adapter, input) {
  const check = validateExplainInput(input);
  if (!check.ok) {
    return { source: "fallback", explanation: fallbackExplanation("INVALID_TIME"), error: check.error };
  }
  try {
    const { result, cancel } = withTimeout(adapter.explain(input), EXPLAIN_TIMEOUT_MS);
    let output;
    try {
      output = await result;
    } finally {
      cancel();
    }
    const validated = validateExplanation(output?.explanation, input);
    if (!validated.ok) {
      return { source: "fallback", explanation: fallbackExplanation(input.reasonCode), error: validated.error };
    }
    return { source: adapter.source, explanation: output.explanation };
  } catch (err) {
    return { source: "fallback", explanation: fallbackExplanation(input.reasonCode), error: String(err?.message ?? err) };
  }
}
