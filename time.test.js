import { describe, it, expect } from "vitest";
import { toMs, formatTime, buildRequest } from "./time.js";

describe("time helpers", () => {
  it("toMs converts an ISO string to epoch milliseconds", () =>
    expect(toMs("2026-10-28T10:00:00")).toBe(new Date("2026-10-28T10:00:00").getTime()));

  it("formatTime returns HH:MM", () =>
    expect(formatTime("2026-10-28T09:05:00")).toBe("09:05"));

  it("buildRequest builds ISO start/end for a date", () =>
    expect(buildRequest("2026-10-28", "12:00", "13:00")).toEqual({
      start: "2026-10-28T12:00:00",
      end: "2026-10-28T13:00:00",
    }));

  it("buildRequest keeps start before end ordering input as given", () => {
    const r = buildRequest("2026-10-28", "17:00", "16:00");
    expect(toMs(r.start)).toBeGreaterThan(toMs(r.end));
  });
});