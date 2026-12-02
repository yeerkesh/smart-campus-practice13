// time.js — the ONLY place that parses/formats/builds date-time values
export const toMs = (iso) => new Date(iso).getTime();

export const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

// builds { start, end } ISO strings from a date and two "HH:MM" values
export const buildRequest = (date, start, end) => ({
  start: `${date}T${start}:00`,
  end: `${date}T${end}:00`,
});