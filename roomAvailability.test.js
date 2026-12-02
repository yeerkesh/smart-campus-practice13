import { describe, it, expect } from "vitest";
import { createRooms } from "./rooms.js";
import { checkRoomAvailability } from "./availability.js";
import { NOW, req } from "./fixtures.js";

const room = (id) => createRooms().find((r) => r.id === id);

describe("room-aware availability (F3, F5)", () => {
  it("same request gives different results for different rooms", () => {
    const r = req("13:00", "14:00");
    expect(checkRoomAvailability(room("A-101"), r, NOW)).toBe("Available");
    expect(checkRoomAvailability(room("B-202"), r, NOW)).toBe("Unavailable");
  });

  it("uses only the chosen room's bookings (B-202 ignores A-101's 11:00-12:00)", () =>
    expect(checkRoomAvailability(room("B-202"), req("11:00", "12:00"), NOW)).toBe("Available"));

  it("F3: blocked room is Unavailable even with no bookings", () => {
    const r = req("16:00", "17:00");
    expect(room("C-303").bookings).toEqual([]);
    expect(checkRoomAvailability(room("C-303"), r, NOW)).toBe("Unavailable");
    expect(checkRoomAvailability(room("A-101"), r, NOW)).toBe("Available");
  });

  it("touching booking endpoints is allowed in D-404", () =>
    expect(checkRoomAvailability(room("D-404"), req("11:30", "12:30"), NOW)).toBe("Available"));

  it("overlap is rejected in D-404", () =>
    expect(checkRoomAvailability(room("D-404"), req("11:00", "12:00"), NOW)).toBe("Unavailable"));

  it("boundary: exactly 120 minutes allowed, 121 rejected", () => {
    expect(checkRoomAvailability(room("A-101"), req("16:00", "18:00"), NOW)).toBe("Available");
    expect(checkRoomAvailability(room("A-101"), req("16:00", "18:01"), NOW)).toBe("Unavailable");
  });

  it("request in the past is rejected", () =>
    expect(checkRoomAvailability(room("A-101"), req("08:00", "09:00"), NOW)).toBe("Unavailable"));

  it("does not mutate the room", () => {
    const a = room("A-101");
    const copy = structuredClone(a);
    checkRoomAvailability(a, req("16:00", "17:00"), NOW);
    expect(a).toEqual(copy);
  });
});