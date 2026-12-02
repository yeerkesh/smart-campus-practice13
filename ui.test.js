// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Real index.html markup (scripts stripped) + real main.js => integration test
const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
const bodyHtml = html
  .match(/<body>([\s\S]*)<\/body>/)[1]
  .replace(/<script[\s\S]*?<\/script>/g, "");

const $ = (id) => document.getElementById(id);
const radios = () => [...document.querySelectorAll('input[name="room"]')];
const pick = (id) => radios().find((r) => r.value === id).click();
const setAttendees = (n) => {
  $("attendees").value = String(n);
  $("attendees").dispatchEvent(new Event("input", { bubbles: true }));
};
const tick = (item) =>
  document.querySelector(`#equipment input[value="${item}"]`).click();
const check = () =>
  $("check-form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));

beforeEach(async () => {
  vi.resetModules();
  document.body.innerHTML = bodyHtml;
  await import("./main.js");
});

describe("UI integration (F1-F5)", () => {
  it("initial state: 4 rooms listed, A-101 selected, idle message", () => {
    expect(radios()).toHaveLength(4);
    expect(radios()[0].value).toBe("A-101");
    expect(radios()[0].checked).toBe(true);
    expect($("room-name").textContent).toBe("Room A-101");
    expect($("result").classList.contains("result--idle")).toBe(true);
  });

  it("successful check: A-101 13:00-14:00 is Available", () => {
    check();
    expect($("result").textContent).toBe("A-101: Available");
    expect($("result").classList.contains("result--ok")).toBe(true);
  });

  it("F5: switching room after a check refreshes the result for the new room", () => {
    check();
    pick("B-202");
    expect($("room-name").textContent).toBe("Room B-202");
    expect($("result").textContent).toBe("B-202: Unavailable");
    expect($("result").classList.contains("result--bad")).toBe(true);
  });

  it("F3: blocked room C-303 is reported Unavailable", () => {
    pick("C-303");
    check();
    expect($("result").textContent).toBe("C-303: Unavailable");
  });

  it("F1 + F4: 31 attendees -> empty state, no rooms, Check disabled; restoring brings rooms back", () => {
    setAttendees(31);
    expect(radios()).toHaveLength(0);
    expect($("rooms-empty").hidden).toBe(false);
    expect($("check-form").querySelector("button").disabled).toBe(true);
    setAttendees(1);
    expect(radios()).toHaveLength(4);
    expect($("rooms-empty").hidden).toBe(true);
  });

  it("F2: selecting Video conference leaves only D-404", () => {
    tick("video-conference");
    expect(radios().map((r) => r.value)).toEqual(["D-404"]);
  });
});
describe("R3: current time on the page", () => {
  it("#now shows the time from config.js (NOW), not stale markup", async () => {
    vi.resetModules();
    document.body.innerHTML = bodyHtml;
    $("now").textContent = "STALE";
    await import("./main.js");
    const { DATE, NOW } = await import("./config.js");
    const { formatTime } = await import("./time.js");
    expect($("now").textContent).toBe(`${DATE} ${formatTime(NOW)}`);
  });
});