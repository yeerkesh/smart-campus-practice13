import { checkRoomAvailability } from "./availability.js";
import { getReasonCode } from "./reasonCode.js";
import { filterRooms } from "./filtering.js";
import { createRooms, freezeRooms } from "./rooms.js";
import { NOW, DATE } from "./config.js";
import { buildRequest, formatTime } from "./time.js";
import { renderRoomList, renderRoomDetails, renderResult, renderReason } from "./ui.js";
import { renderExplanation } from "./explainUi.js";
import { explainAvailability, mockAdapter } from "./explain.js";

const IDLE_TEXT = "Enter a time range and check availability.";

const rooms = freezeRooms(createRooms()); // AC5: deep-frozen, bookings cannot be mutated
let selectedId = null;
let hasChecked = false;
let lastExplanationInput = null;
let explanationRequestId = 0;

const $ = (id) => document.getElementById(id);
const attendeesEl = $("attendees");
const equipmentEl = $("equipment");
const roomsListEl = $("rooms-list");
const emptyEl = $("rooms-empty");
const roomNameEl = $("room-name");
const bookingsListEl = $("bookings-list");
const form = $("check-form");
const submitBtn = form.querySelector("button");
const startEl = $("start");
const endEl = $("end");
const resultEl = $("result");
const reasonEl = $("reason");
const explainBtn = $("explain-btn");
const explanationEl = $("explanation");
$("now").textContent = `${DATE} ${formatTime(NOW)}`; // R3: show the real current time

const findRoom = () => rooms.find((r) => r.id === selectedId);

function getCriteria() {
  return {
    attendees: Number(attendeesEl.value) || 0,
    equipment: [...equipmentEl.querySelectorAll("input:checked")].map((i) => i.value),
  };
}

function updateRooms() {
  const matches = filterRooms(rooms, getCriteria());
  if (!matches.some((r) => r.id === selectedId)) {
    selectedId = matches.length ? matches[0].id : null;
  }
  renderRoomList(roomsListEl, matches, selectedId);
  emptyEl.hidden = matches.length > 0; // F4
  updateSelectedRoom();
  refreshResult();
}

function updateSelectedRoom() {
  const room = findRoom();
  renderRoomDetails(roomNameEl, bookingsListEl, room);
  submitBtn.disabled = !room;
}

function runCheck() {
  const room = findRoom();
  if (!room) {
    renderResult(resultEl, "Select a room first.", "bad");
    renderReason(reasonEl, null);
    return;
  }
  // Invalidate any pending explanation from an earlier check (see click handler)
  explanationRequestId += 1;
  explainBtn.disabled = false;
  const request = buildRequest(DATE, startEl.value, endEl.value);
  const result = checkRoomAvailability(room, request, NOW);
  const reasonCode = getReasonCode(room.bookings, request, NOW, { blocked: room.blocked });
  renderResult(resultEl, `${room.id}: ${result}`, result === "Available" ? "ok" : "bad");
  renderReason(reasonEl, reasonCode, request); // AC6: say why
  lastExplanationInput = {
    roomLabel: room.id,
    start: request.start,
    end: request.end,
    isAvailable: result === "Available",
    reasonCode,
  };
  explainBtn.hidden = false;
  renderExplanation(explanationEl, null); // reset old explanation on every check
}

// F5: after a room change, re-run the check if the user already checked once
function refreshResult() {
  if (hasChecked && selectedId) {
    runCheck();
  } else {
    renderResult(resultEl, IDLE_TEXT, "idle");
    renderReason(reasonEl, null);
    // No room to explain: drop any stale explanation tied to a previous room
    explanationRequestId += 1;
    lastExplanationInput = null;
    explainBtn.hidden = true;
    renderExplanation(explanationEl, null);
  }
}

attendeesEl.addEventListener("input", updateRooms);
equipmentEl.addEventListener("change", updateRooms);
roomsListEl.addEventListener("change", (e) => {
  selectedId = e.target.value;
  updateSelectedRoom();
  refreshResult();
});
explainBtn.addEventListener("click", () => {
  const input = lastExplanationInput;
  if (!input) return;
  const requestId = ++explanationRequestId;
  explainBtn.disabled = true;
  renderExplanation(explanationEl, { source: null, text: "Generating explanation…" });
  explainAvailability(mockAdapter, input).then((out) => {
    if (requestId !== explanationRequestId) return; // a newer check superseded this
    explainBtn.disabled = false;
    renderExplanation(explanationEl, { source: out.source, text: out.explanation });
  });
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  hasChecked = true;
  runCheck();
});

updateRooms();