// Practice #13 / Issue #2 - regression tests for the duration validation message (121 minutes)
// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { checkAvailability } from "./availability.js";
import { reasonMessage } from "./ui.js";
import { NOW, fresh, req } from "./fixtures.js";

const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
const bodyHtml = html.match(/<body>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/g, "");
const $ = (id) => document.getElementById(id);
const setTimes = (s, e) => { $("start").value = s; $("end").value = e; };
const check = () => $("check-form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));

describe("reasonMessage for duration", () => {
  it("121 minutes: message states the 120 limit and the requested 121", () => {
    const msg = reasonMessage("INVALID_TIME", req("16:00", "18:01"));
    expect(msg).toContain("120");
    expect(msg).toContain("121");
  });
  it("longer request shows the real number", () => {
    expect(reasonMessage("INVALID_TIME", req("16:00", "19:00"))).toContain("180");
  });
  it("0 minutes keeps the generic invalid-time message", () => {
    expect(reasonMessage("INVALID_TIME", req("16:00", "16:00"))).toContain("Invalid time range");
    expect(reasonMessage("INVALID_TIME", req("16:00", "16:00"))).not.toContain("requested");
  });
  it("other reason codes are unchanged", () => {
    expect(reasonMessage("AVAILABLE", req("16:00", "17:00"))).toContain("free");
  });
});

describe("booking decisions are unchanged", () => {
  it("120 minutes Available, 121 minutes Unavailable, 0 minutes Unavailable", () => {
    expect(checkAvailability(fresh(), req("16:00", "18:00"), NOW)).toBe("Available");
    expect(checkAvailability(fresh(), req("16:00", "18:01"), NOW)).toBe("Unavailable");
    expect(checkAvailability(fresh(), req("16:00", "16:00"), NOW)).toBe("Unavailable");
  });
  it("message code does not mutate bookings", () => {
    const b = fresh();
    const copy = structuredClone(b);
    reasonMessage("INVALID_TIME", req("16:00", "18:01"));
    expect(b).toEqual(copy);
  });
});

describe("UI shows the new message", () => {
  beforeEach(async () => {
    vi.resetModules();
    document.body.innerHTML = bodyHtml;
    await import("./main.js");
  });
  it("121 minutes: result Unavailable + visible message with 120 and 121", () => {
    setTimes("16:00", "18:01");
    check();
    expect($("result").textContent).toContain("Unavailable");
    expect($("reason").hidden).toBe(false);
    expect($("reason").textContent).toContain("120");
    expect($("reason").textContent).toContain("121");
  });
  it("120 minutes: no duration error", () => {
    setTimes("16:00", "18:00");
    check();
    expect($("result").textContent).toContain("Available");
    expect($("reason").textContent).not.toContain("requested");
  });
});
