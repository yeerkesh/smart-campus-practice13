// ui.js — presentation only: builds DOM from data. No business rules, no state.
import { formatTime, toMs } from "./time.js";

export function renderRoomList(container, rooms, selectedId) {
  container.textContent = "";
  for (const r of rooms) {
    const li = document.createElement("li");
    const label = document.createElement("label");
    label.className = "check";
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "room";
    input.value = r.id;
    input.checked = r.id === selectedId;
    const span = document.createElement("span");
    span.textContent =
      `${r.name} · capacity ${r.capacity} · ${r.equipment.join(", ")}` +
      (r.blocked ? " · BLOCKED" : "");
    label.append(input, span);
    li.append(label);
    container.append(li);
  }
}

export function renderRoomDetails(nameEl, bookingsEl, room) {
  nameEl.textContent = room ? `Room ${room.id}` : "No room selected";
  bookingsEl.textContent = "";
  if (!room) return;
  const sorted = [...room.bookings].sort((a, b) => toMs(a.start) - toMs(b.start));
  for (const b of sorted) {
    const li = document.createElement("li");
    li.textContent = `${formatTime(b.start)} – ${formatTime(b.end)}`;
    bookingsEl.appendChild(li);
  }
}

// status: "ok" | "bad" | "idle"
export function renderResult(el, text, status) {
  el.textContent = text;
  el.className = `result result--${status}`;
}

// AC6: understandable message for every reason code (presentation only, no rules)
export const REASON_MESSAGES = {
  AVAILABLE: "The room is free for the selected time.",
  OVERLAP_BOOKING: "The time overlaps an existing booking.",
  ROOM_BLOCKED: "The room is blocked and cannot be booked.",
  INVALID_TIME: "Invalid time range: enter a start before the end, at most 120 minutes.",
  PAST_TIME: "The start time must be in the future.",
};

export function renderReason(el, code) {
  const text = code ? REASON_MESSAGES[code] : "";
  el.textContent = text ?? "";
  el.hidden = !text;
}
