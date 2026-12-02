// @vitest-environment jsdom
// Regression test for Fix A: a pending explanation must be invalidated by a new
// check (explanation block stays empty, Explain button re-enabled).
// Uses vi.mock to control when explainAvailability resolves.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const state = vi.hoisted(() => ({ resolveExplain: null }));

vi.mock("./explain.js", () => ({
  explainAvailability: () =>
    new Promise((res) => {
      state.resolveExplain = res;
    }),
  mockAdapter: { source: "mock", explain: async () => ({ explanation: "unused" }) },
}));

const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
const bodyHtml = html
  .match(/<body>([\s\S]*)<\/body>/)[1]
  .replace(/<script[\s\S]*?<\/script>/g, "");

const $ = (id) => document.getElementById(id);
const check = () =>
  $("check-form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
const flush = () => new Promise((r) => setTimeout(r, 0));

beforeEach(async () => {
  vi.resetModules();
  state.resolveExplain = null;
  document.body.innerHTML = bodyHtml;
  await import("./main.js");
});

describe("regression: pending explanation is invalidated by a new check", () => {
  it("stale resolved explanation is not rendered and the Explain button is re-enabled", async () => {
    check(); // first check
    $("explain-btn").click(); // explanation request goes pending
    expect($("explain-btn").disabled).toBe(true);

    check(); // second check while the explanation is still pending
    expect($("explanation").hidden).toBe(true);

    state.resolveExplain({ source: "mock", explanation: "STALE EXPLANATION" });
    await flush();

    expect($("explanation").textContent).not.toMatch(/STALE/);
    expect($("explanation").hidden).toBe(true);
    expect($("explain-btn").disabled).toBe(false);
  });
});
