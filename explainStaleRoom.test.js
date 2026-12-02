// @vitest-environment jsdom
// Practice #10 regression: when filters leave no room, a previous explanation must not stay actionable.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
const bodyHtml = html.match(/<body>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/g, "");
const $ = (id) => document.getElementById(id);
const check = () => $("check-form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
const setAttendees = (n) => {
  $("attendees").value = String(n);
  $("attendees").dispatchEvent(new Event("input", { bubbles: true }));
};

beforeEach(async () => {
  vi.resetModules();
  document.body.innerHTML = bodyHtml;
  await import("./main.js");
});

describe("stale explanation after filters match no room", () => {
  it("hides Explain button and clears explanation when no room is selected", () => {
    check();
    $("explain-btn").click();
    setAttendees(500);
    expect($("rooms-empty").hidden).toBe(false);
    expect($("explain-btn").hidden).toBe(true);
    expect($("explanation").hidden).toBe(true);
  });
});
