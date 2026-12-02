import { buildRequest } from "./time.js";
import { DATE } from "./config.js";

export { NOW, DATE } from "./config.js";

export function fresh() {
  return [
    { start: "2026-10-28T14:00:00", end: "2026-10-28T15:00:00" },
    { start: "2026-10-28T11:00:00", end: "2026-10-28T12:00:00" },
  ];
}

export const req = (s, e) => buildRequest(DATE, s, e);