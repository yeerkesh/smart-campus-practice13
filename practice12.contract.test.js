// Practice #12 - T1..T8 contract tests for the code-based solution.
// Fixed demo clock NOW = 2026-10-28 10:00 (config.js). Fictional bookings: 11:00-12:00, 14:00-15:00.
import { describe, it, expect } from "vitest";
import { evaluateRequest } from "./availability.js";
import { createRooms, freezeRooms } from "./rooms.js";
import { NOW, fresh, req } from "./fixtures.js";

const verdict = (code) => (code === "AVAILABLE" ? "Available" : "Unavailable");

describe("Practice #12 T1-T8 (code-based)", () => {
  it("T1 valid free interval -> Available", () => {
    const c = evaluateRequest(fresh(), req("16:00", "17:00"), NOW);
    expect(c).toBe("AVAILABLE");
  });
  it("T2 overlap with existing booking -> Unavailable", () => {
    const c = evaluateRequest(fresh(), req("11:30", "12:30"), NOW);
    expect(verdict(c)).toBe("Unavailable");
    expect(c).toBe("OVERLAP_BOOKING");
  });
  it("T3 blocked room -> Unavailable", () => {
    const c = evaluateRequest(fresh(), req("16:00", "17:00"), NOW, { blocked: true });
    expect(c).toBe("ROOM_BLOCKED");
  });
  it("T4 duration = 0 -> validation error", () => {
    expect(evaluateRequest(fresh(), req("16:00", "16:00"), NOW)).toBe("INVALID_TIME");
  });
  it("T5 duration = 121 min -> validation error", () => {
    expect(evaluateRequest(fresh(), req("16:00", "18:01"), NOW)).toBe("INVALID_TIME");
  });
  it("T6 past start -> validation error", () => {
    expect(evaluateRequest(fresh(), req("08:00", "09:00"), NOW)).toBe("PAST_TIME");
  });
  it("T7 adjacent non-overlapping interval -> Available", () => {
    expect(evaluateRequest(fresh(), req("12:00", "13:00"), NOW)).toBe("AVAILABLE");
  });
  it("T8 booking data unchanged after checks", () => {
    const rooms = freezeRooms(createRooms());
    const before = JSON.stringify(rooms);
    for (const r of [req("16:00","17:00"), req("11:30","12:30"), req("16:00","16:00"), req("16:00","18:01"), req("08:00","09:00"), req("12:00","13:00")]) {
      for (const room of rooms) evaluateRequest(room.bookings, r, NOW, { blocked: room.blocked });
    }
    expect(JSON.stringify(rooms)).toBe(before);
  });
});
