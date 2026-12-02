// Assignment #06 - regression tests for the two review fixes (F1 boundary, F2 reason message in the UI)
// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { evaluateRequest } from "./availability.js";
import { NOW, fresh, req } from "./fixtures.js";

const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
const bodyHtml = html.match(/<body>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/g, "");
const $ = (id) => document.getElementById(id);
const setTimes = (s, e) => { $("start").value = s; $("end").value = e; };
const check = () => $("check-form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));

describe("F1: 'now' boundary (AC1)", () => {
  it("start exactly at the current time is rejected as PAST_TIME", () => {
    expect(evaluateRequest(fresh(), req("10:00", "11:00"), NOW)).toBe("PAST_TIME");
  });
  it("one minute after now is still accepted", () => {
    expect(evaluateRequest([], req("10:01", "11:00"), NOW)).toBe("AVAILABLE");
  });
});

describe("F2: reason message is visible (AC6)", () => {
  beforeEach(async () => {
    vi.resetModules();
    document.body.innerHTML = bodyHtml;
    await import("./main.js");
  });
  it.each([
    ["16:00", "17:00", "free for the selected time"],
    ["11:30", "12:30", "overlaps an existing booking"],
    ["08:00", "09:00", "must be in the future"],
    ["16:00", "16:00", "Invalid time range"],
    ["16:00", "19:00", "Invalid time range"],
    ["", "", "Invalid time range"],
  ])("%s-%s shows a reason", (s, e, fragment) => {
    setTimes(s, e);
    check();
    expect($("reason").hidden).toBe(false);
    expect($("reason").textContent).toContain(fragment);
  });
  it("reason is hidden in the idle state", () => {
    expect($("reason").hidden).toBe(true);
  });
});
