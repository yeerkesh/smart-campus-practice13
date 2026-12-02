// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
const bodyHtml = html
  .match(/<body>([\s\S]*)<\/body>/)[1]
  .replace(/<script[\s\S]*?<\/script>/g, "");

const $ = (id) => document.getElementById(id);
const pick = (id) =>
  [...document.querySelectorAll('input[name="room"]')].find((r) => r.value === id).click();
const check = () =>
  $("check-form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));

beforeEach(async () => {
  vi.resetModules();
  document.body.innerHTML = bodyHtml;
  await import("./main.js");
});

describe("UI: explain availability", () => {
  it("button is hidden before any check", () => {
    expect($("explain-btn").hidden).toBe(true);
  });

  it("button appears after a check and shows a labeled mock explanation; status badge unchanged", async () => {
    check();
    expect($("result").textContent).toBe("A-101: Available");
    expect($("result").classList.contains("result--ok")).toBe(true);
    expect($("explain-btn").hidden).toBe(false);

    $("explain-btn").click();
    await vi.waitFor(() => {
      expect($("explanation").hidden).toBe(false);
      expect($("explanation").textContent).toMatch(/Generated explanation \(mock\)/);
      expect($("explanation").textContent).toMatch(/free for A-101/i);
    });
    // availability status badge untouched
    expect($("result").textContent).toBe("A-101: Available");
    expect($("result").classList.contains("result--ok")).toBe(true);
  });

  it("unavailable room (overlap) shows labeled explanation and unchanged bad status", async () => {
    pick("B-202");
    check();
    expect($("result").textContent).toBe("B-202: Unavailable");
    $("explain-btn").click();
    await vi.waitFor(() => {
      expect($("explanation").textContent).toMatch(/Generated explanation \(mock\)/);
      expect($("explanation").textContent).toMatch(/overlap/i);
    });
    expect($("result").textContent).toBe("B-202: Unavailable");
    expect($("result").classList.contains("result--bad")).toBe(true);
  });
});
