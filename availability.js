import { toMs } from "./time.js";

export const MAX_DURATION_MIN = 120;

// Single source of truth for the availability rules (AC1-AC4).
// Returns a machine-readable reason code; checkAvailability() and getReasonCode() both use it.
export function evaluateRequest(bookings, request, now, room = { blocked: false }) {
  const start = toMs(request.start);
  const end = toMs(request.end);

  if (Number.isNaN(start) || Number.isNaN(end)) return "INVALID_TIME"; // AC1: invalid times
  if (start >= end) return "INVALID_TIME";                             // AC1
  if (start <= now.getTime()) return "PAST_TIME";                      // AC1: start must be strictly in the future
  if ((end - start) / 60000 > MAX_DURATION_MIN) return "INVALID_TIME"; // AC2
  if (room.blocked) return "ROOM_BLOCKED";                             // AC3

  for (const b of bookings) {
    if (start < toMs(b.end) && end > toMs(b.start)) return "OVERLAP_BOOKING"; // AC4: touching endpoints is allowed
  }
  return "AVAILABLE";
}

export function checkAvailability(bookings, request, now, room = { blocked: false }) {
  return evaluateRequest(bookings, request, now, room) === "AVAILABLE" ? "Available" : "Unavailable";
}

// Checks availability using ONLY the chosen room's own bookings and blocked status (F3, F5)
export function checkRoomAvailability(room, request, now) {
  return checkAvailability(room.bookings, request, now, { blocked: room.blocked });
}
