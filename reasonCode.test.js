import { describe, it, expect } from "vitest";
import { checkAvailability } from "./availability.js";
import { getReasonCode, REASON_CODES } from "./reasonCode.js";
import { NOW, fresh, req } from "./fixtures.js";

// Every existing checkAvailability case, checked for agreement.
const cases = [
  { name: "AC1 start >= end", bookings: null, request: req("16:00", "16:00"), room: null, expectedCode: "INVALID_TIME" },
  { name: "AC1 in the past", bookings: null, request: req("08:00", "09:00"), room: null, expectedCode: "PAST_TIME" },
  { name: "AC2 121 min rejected", bookings: null, request: req("16:00", "18:01"), room: null, expectedCode: "INVALID_TIME" },
  { name: "AC2 120 min allowed", bookings: null, request: req("16:00", "18:00"), room: null, expectedCode: "AVAILABLE" },
  { name: "AC3 blocked room", bookings: null, request: req("16:00", "17:00"), room: { blocked: true }, expectedCode: "ROOM_BLOCKED" },
  { name: "AC4 overlap rejected", bookings: null, request: req("11:30", "12:30"), room: null, expectedCode: "OVERLAP_BOOKING" },
  { name: "AC4 touching end allowed", bookings: null, request: req("12:00", "13:00"), room: null, expectedCode: "AVAILABLE" },
  { name: "AC4 touching start allowed", bookings: null, request: req("13:00", "14:00"), room: null, expectedCode: "AVAILABLE" },
  { name: "AC4 fits exactly between two bookings", bookings: null, request: req("12:00", "14:00"), room: null, expectedCode: "AVAILABLE" },
  { name: "AC4 request containing a booking", bookings: null, request: req("10:30", "12:30"), room: null, expectedCode: "OVERLAP_BOOKING" },
  { name: "AC1 reversed interval", bookings: null, request: req("17:00", "16:00"), room: null, expectedCode: "INVALID_TIME" },
  { name: "AC1 invalid empty times", bookings: null, request: { start: "2026-10-28T:00", end: "2026-10-28T:00" }, room: null, expectedCode: "INVALID_TIME" },
  { name: "free slot", bookings: null, request: req("16:00", "17:00"), room: null, expectedCode: "AVAILABLE" },
];

describe("reasonCode agrees with checkAvailability", () => {
  for (const c of cases) {
    it(`${c.name} -> ${c.expectedCode}`, () => {
      const bookings = c.bookings ?? fresh();
      const room = c.room ?? { blocked: false };
      const result = checkAvailability(bookings, c.request, NOW, room);
      const code = getReasonCode(bookings, c.request, NOW, room);

      if (c.expectedCode === "AVAILABLE") {
        expect(result).toBe("Available");
        expect(code).toBe("AVAILABLE");
      } else {
        expect(result).toBe("Unavailable");
        expect(code).toBe(c.expectedCode);
        expect(code).not.toBe("AVAILABLE");
      }
    });
  }

  it("returns a known code for every case", () => {
    for (const c of cases) {
      const bookings = c.bookings ?? fresh();
      const room = c.room ?? { blocked: false };
      expect(REASON_CODES).toContain(getReasonCode(bookings, c.request, NOW, room));
    }
  });
});

// Practice/Assignment refactoring check: agreement over a grid of requests (all start/end pairs, with and without block).
describe("single rule function: grid agreement", () => {
  it("checkAvailability and getReasonCode agree for every start/end pair", () => {
    const times = ["", "08:00", "10:00", "10:30", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "18:00", "20:00"];
    let n = 0;
    for (const s of times) for (const e of times) for (const blocked of [false, true]) {
      const room = { blocked };
      const r = req(s, e);
      const ok = checkAvailability(fresh(), r, NOW, room) === "Available";
      expect(getReasonCode(fresh(), r, NOW, room) === "AVAILABLE").toBe(ok);
      n += 1;
    }
    expect(n).toBe(288);
  });
});
