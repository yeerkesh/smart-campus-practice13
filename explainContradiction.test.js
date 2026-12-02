// Regression tests for Fix B: contradiction detection in validateExplanation.
import { describe, it, expect } from "vitest";
import { validateExplanation } from "./explain.js";

const avail = {
  roomLabel: "A-101",
  start: "2026-10-28T13:00:00",
  end: "2026-10-28T14:00:00",
  isAvailable: true,
  reasonCode: "AVAILABLE",
};
const unavail = { ...avail, roomLabel: "B-202", isAvailable: false, reasonCode: "OVERLAP_BOOKING" };

describe("regression: contradiction detection handles negation and synonyms", () => {
  it("accepts a correct negated explanation when unavailable", () => {
    expect(validateExplanation("The room is not available then.", unavail).ok).toBe(true);
  });

  it("rejects 'free to use' when unavailable", () => {
    expect(validateExplanation("B-202 is free to use at that time.", unavail).ok).toBe(false);
  });

  it("rejects 'open, you may book it' when unavailable", () => {
    expect(validateExplanation("B-202 is open, you may book it.", unavail).ok).toBe(false);
  });

  it("rejects 'already taken' when available", () => {
    expect(validateExplanation("A-101 is already taken then.", avail).ok).toBe(false);
  });

  it("rejects 'occupied' when available", () => {
    expect(validateExplanation("A-101 is occupied then.", avail).ok).toBe(false);
  });
});
