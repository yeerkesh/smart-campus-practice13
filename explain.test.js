import { describe, it, expect } from "vitest";
import {
  explainAvailability,
  mockAdapter,
  validateExplainInput,
  validateExplanation,
  fallbackExplanation,
  EXPLAIN_TIMEOUT_MS,
} from "./explain.js";

const baseInput = {
  roomLabel: "A-101",
  start: "2026-10-28T13:00:00",
  end: "2026-10-28T14:00:00",
  isAvailable: true,
  reasonCode: "AVAILABLE",
};

const slowAdapter = (ms) => ({
  source: "mock",
  explain: () => new Promise((resolve) => setTimeout(() => resolve({ explanation: "too late" }), ms)),
});

const failingAdapter = () => ({
  source: "mock",
  explain: () => Promise.reject(new Error("adapter exploded")),
});

const badOutputAdapter = (explanation) => ({
  source: "llm",
  explain: () => Promise.resolve({ explanation }),
});

describe("explainAvailability: normal cases", () => {
  it("available -> mock explanation that agrees with isAvailable", async () => {
    const out = await explainAvailability(mockAdapter, baseInput);
    expect(out.source).toBe("mock");
    expect(typeof out.explanation).toBe("string");
    expect(out.explanation.length).toBeGreaterThan(0);
    expect(out.explanation.length).toBeLessThanOrEqual(200);
  });

  it("overlap booking -> mock explanation", async () => {
    const out = await explainAvailability(mockAdapter, { ...baseInput, isAvailable: false, reasonCode: "OVERLAP_BOOKING" });
    expect(out.source).toBe("mock");
    expect(out.explanation).toMatch(/overlap/i);
  });

  it("blocked room -> mock explanation", async () => {
    const out = await explainAvailability(mockAdapter, { ...baseInput, isAvailable: false, reasonCode: "ROOM_BLOCKED" });
    expect(out.source).toBe("mock");
    expect(out.explanation).toMatch(/blocked/i);
  });

  it("invalid time -> mock explanation", async () => {
    const out = await explainAvailability(mockAdapter, {
      ...baseInput,
      start: "2026-10-28T14:00:00",
      end: "2026-10-28T13:00:00",
      isAvailable: false,
      reasonCode: "INVALID_TIME",
    });
    expect(out.source).toBe("mock");
    expect(out.explanation).toMatch(/not a valid/i);
  });

  it("past time -> mock explanation", async () => {
    const out = await explainAvailability(mockAdapter, {
      ...baseInput,
      start: "2026-10-28T08:00:00",
      end: "2026-10-28T09:00:00",
      isAvailable: false,
      reasonCode: "PAST_TIME",
    });
    expect(out.source).toBe("mock");
    expect(out.explanation).toMatch(/past/i);
  });

  it("mock explanation contains no invented numbers", async () => {
    const out = await explainAvailability(mockAdapter, baseInput);
    expect(validateExplanation(out.explanation, baseInput).ok).toBe(true);
  });
});

describe("explainAvailability: failure cases", () => {
  it("empty input -> fallback without calling the adapter", async () => {
    let called = false;
    const spyAdapter = { source: "mock", explain: () => { called = true; return Promise.resolve({ explanation: "x" }); } };
    const out = await explainAvailability(spyAdapter, { ...baseInput, roomLabel: "" });
    expect(out.source).toBe("fallback");
    expect(called).toBe(false);
    expect(out.explanation).toBe(fallbackExplanation("INVALID_TIME"));
  });

  it("long room label (>20 chars) -> fallback", async () => {
    const out = await explainAvailability(mockAdapter, { ...baseInput, roomLabel: "A-101-with-a-way-too-long-label" });
    expect(out.source).toBe("fallback");
  });

  it("unknown room label shape is still just text; unknown reason code -> fallback", async () => {
    const out = await explainAvailability(mockAdapter, { ...baseInput, reasonCode: "SOMETHING_ELSE" });
    expect(out.source).toBe("fallback");
  });

  it("timeout -> deterministic fallback with source fallback", async () => {
    const out = await explainAvailability(slowAdapter(EXPLAIN_TIMEOUT_MS + 5000), baseInput);
    expect(out.source).toBe("fallback");
    expect(out.explanation).toBe(fallbackExplanation("AVAILABLE"));
  }, 10000);

  it("simulated API failure -> deterministic fallback", async () => {
    const out = await explainAvailability(failingAdapter(), baseInput);
    expect(out.source).toBe("fallback");
    expect(out.explanation).toBe(fallbackExplanation("AVAILABLE"));
  });

  it("contradicting output (says available when unavailable) -> fallback", async () => {
    const input = { ...baseInput, isAvailable: false, reasonCode: "OVERLAP_BOOKING" };
    const out = await explainAvailability(badOutputAdapter("The room is available and can be booked."), input);
    expect(out.source).toBe("fallback");
  });

  it("output with invented booking details (numbers) -> fallback", async () => {
    const out = await explainAvailability(badOutputAdapter("Room A-101 has booking 4711 at 09:30 to 10:45."), baseInput);
    expect(out.source).toBe("fallback");
  });

  it("output longer than 200 chars -> fallback", async () => {
    const long = "This is a very long explanation that keeps going and going.".repeat(5);
    const out = await explainAvailability(badOutputAdapter(long), baseInput);
    expect(out.source).toBe("fallback");
  });

  it("output with more than 2 sentences -> fallback", async () => {
    const out = await explainAvailability(badOutputAdapter("One. Two. Three."), baseInput);
    expect(out.source).toBe("fallback");
  });

  it("output is not a string -> fallback", async () => {
    const out = await explainAvailability(badOutputAdapter(42), baseInput);
    expect(out.source).toBe("fallback");
  });

  it("non-object input -> fallback", async () => {
    const out = await explainAvailability(mockAdapter, null);
    expect(out.source).toBe("fallback");
  });
});

describe("validateExplainInput", () => {
  it("accepts a well-formed input", () => {
    expect(validateExplainInput(baseInput).ok).toBe(true);
  });
  it("rejects malformed times", () => {
    expect(validateExplainInput({ ...baseInput, start: "not-a-time" }).ok).toBe(false);
  });
  it("rejects non-boolean isAvailable", () => {
    expect(validateExplainInput({ ...baseInput, isAvailable: "yes" }).ok).toBe(false);
  });
  it("rejects reason code contradicting isAvailable", () => {
    expect(validateExplainInput({ ...baseInput, reasonCode: "ROOM_BLOCKED" }).ok).toBe(false);
  });
});
