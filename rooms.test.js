import { describe, it, expect } from "vitest";
import { createRooms } from "./rooms.js";
import { fresh } from "./fixtures.js";

describe("room catalog", () => {
  it("contains at least 4 rooms", () =>
    expect(createRooms().length).toBeGreaterThanOrEqual(4));

  it("every room has id, name, capacity, equipment, blocked and bookings", () => {
    for (const r of createRooms()) {
      expect(typeof r.id).toBe("string");
      expect(typeof r.name).toBe("string");
      expect(r.capacity).toBeGreaterThan(0);
      expect(Array.isArray(r.equipment)).toBe(true);
      expect(typeof r.blocked).toBe("boolean");
      expect(Array.isArray(r.bookings)).toBe(true);
    }
  });

  it("room ids are unique", () => {
    const ids = createRooms().map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("at least one room is blocked and one is not", () => {
    const rooms = createRooms();
    expect(rooms.some((r) => r.blocked)).toBe(true);
    expect(rooms.some((r) => !r.blocked)).toBe(true);
  });

  it("A-101 keeps the original bookings (behavior preserved)", () =>
    expect(createRooms()[0].bookings).toEqual(fresh()));

  it("createRooms() returns independent copies", () => {
    const a = createRooms();
    const b = createRooms();
    expect(a).not.toBe(b);
    a[0].bookings.push({ start: "x", end: "y" });
    expect(b[0].bookings.length).toBe(2);
  });
});
import { freezeRooms } from "./rooms.js";
describe("Practice #10 regression: AC5 deep freeze", () => {
  it("freezeRooms makes bookings, equipment and room fields immutable", () => {
    const rooms = freezeRooms(createRooms());
    expect(() => rooms[0].bookings.push({ start: "x", end: "y" })).toThrow();
    expect(() => { rooms[0].blocked = true; }).toThrow();
    expect(() => { rooms[0].bookings[0].start = "z"; }).toThrow();
    expect(() => rooms[0].equipment.push("laser")).toThrow();
    expect(rooms[0].bookings.length).toBe(2);
    expect(rooms[0].blocked).toBe(false);
  });
  it("createRooms still returns a fresh, mutable catalog each call", () => {
    const a = createRooms();
    a[0].bookings.push({ start: "x", end: "y" });
    expect(createRooms()[0].bookings.length).toBe(2);
  });
});
