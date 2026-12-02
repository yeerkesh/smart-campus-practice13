import { describe, it, expect } from "vitest";
import { checkAvailability } from "./availability.js";
import { NOW, fresh, req } from "./fixtures.js";

describe("AC1 invalid time", () => {
  it("start >= end", () => expect(checkAvailability(fresh(), req("16:00","16:00"), NOW)).toBe("Unavailable"));
  it("in the past", () => expect(checkAvailability(fresh(), req("08:00","09:00"), NOW)).toBe("Unavailable"));
});
describe("AC2 duration", () => {
  it("121 min rejected", () => expect(checkAvailability(fresh(), req("16:00","18:01"), NOW)).toBe("Unavailable"));
  it("120 min allowed", () => expect(checkAvailability(fresh(), req("16:00","18:00"), NOW)).toBe("Available"));
});
describe("AC3 blocked room", () => {
  it("blocked", () => expect(checkAvailability(fresh(), req("16:00","17:00"), NOW, { blocked: true })).toBe("Unavailable"));
});
describe("AC4 overlap", () => {
  it("overlap rejected", () => expect(checkAvailability(fresh(), req("11:30","12:30"), NOW)).toBe("Unavailable"));
  it("touching end allowed", () => expect(checkAvailability(fresh(), req("12:00","13:00"), NOW)).toBe("Available"));
  it("touching start allowed", () => expect(checkAvailability(fresh(), req("13:00","14:00"), NOW)).toBe("Available"));
});
describe("AC5 no mutation", () => {
  it("bookings unchanged", () => {
    const b = fresh(); const copy = structuredClone(b);
    checkAvailability(b, req("16:00","17:00"), NOW);
    expect(b).toEqual(copy);
  });
});

describe("AC4 regression", () => {
  it("fits exactly between two bookings (touches both)", () =>
    expect(checkAvailability(fresh(), req("12:00","14:00"), NOW)).toBe("Available"));

  it("request fully containing a booking is rejected", () =>
    expect(checkAvailability(fresh(), req("10:30","12:30"), NOW)).toBe("Unavailable"));
});

describe("AC5 regression", () => {
  it("works on a frozen array (proves no in-place sort)", () => {
    const b = Object.freeze(fresh());
    expect(checkAvailability(b, req("16:00","17:00"), NOW)).toBe("Available");
  });
});

describe("AC1 regression", () => {
  // AC1: start >= end is invalid. A reversed interval (start after end) is rejected.
  it("reversed interval (start after end) is unavailable", () =>
    expect(checkAvailability(fresh(), req("17:00","16:00"), NOW)).toBe("Unavailable"));
});

describe("AC5 regression: fresh independence", () => {
  // AC5: fresh() must return a new independent array on every call so callers
  // never share or mutate the same fixture instance.
  it("fresh() returns a new array on every call (not the same reference)", () => {
    const a = fresh();
    const b = fresh();
    expect(a).not.toBe(b);
    expect(a).toEqual(b);
  });
});
it("rejects invalid (empty) times instead of returning Available (AC1)", () => {
  const bad = { start: "2026-10-28T:00", end: "2026-10-28T:00" };
  expect(checkAvailability(fresh(), bad, NOW)).toBe("Unavailable");
});