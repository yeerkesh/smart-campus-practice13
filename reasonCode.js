// reasonCode.js — machine-readable companion to checkAvailability.
// Delegates to the same rule function as checkAvailability (availability.js), so the
// code can never disagree with the authoritative result. Read-only.
import { evaluateRequest } from "./availability.js";

export const REASON_CODES = [
  "AVAILABLE",
  "OVERLAP_BOOKING",
  "ROOM_BLOCKED",
  "INVALID_TIME",
  "PAST_TIME",
];

export function getReasonCode(bookings, request, now, room = { blocked: false }) {
  return evaluateRequest(bookings, request, now, room);
}
