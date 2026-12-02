import { describe, it, expect } from "vitest";
import { createRooms } from "./rooms.js";
import { filterRooms } from "./filtering.js";

const ids = (rooms) => rooms.map((r) => r.id);

describe("F1 capacity filter", () => {
  it("exact capacity is accepted (12 attendees keeps B-202)", () =>
    expect(ids(filterRooms(createRooms(), { attendees: 12 }))).toEqual(["A-101", "B-202", "C-303"]));

  it("insufficient capacity is rejected (13 attendees drops B-202)", () =>
    expect(ids(filterRooms(createRooms(), { attendees: 13 }))).toEqual(["A-101", "C-303"]));

  it("no room is large enough -> empty result (basis for F4)", () =>
    expect(filterRooms(createRooms(), { attendees: 31 })).toEqual([]));
});

describe("F2 equipment filter", () => {
  it("room must contain ALL selected items", () =>
    expect(ids(filterRooms(createRooms(), { equipment: ["projector", "whiteboard"] }))).toEqual(["A-101", "D-404"]));

  it("single rare item matches only one room", () =>
    expect(ids(filterRooms(createRooms(), { equipment: ["video-conference"] }))).toEqual(["D-404"]));

  it("one present + one missing item -> no rooms", () =>
    expect(filterRooms(createRooms(), { equipment: ["projector", "piano"] })).toEqual([]));
});

describe("combined filters and edge cases", () => {
  it("capacity and equipment are applied together", () =>
    expect(ids(filterRooms(createRooms(), { attendees: 10, equipment: ["projector"] }))).toEqual(["A-101", "C-303"]));

  it("no requirements returns all rooms", () =>
    expect(filterRooms(createRooms(), {})).toHaveLength(4));

  it("blocked room still passes the filter (availability reports it as Unavailable)", () =>
    expect(ids(filterRooms(createRooms(), { attendees: 20, equipment: ["computers"] }))).toEqual(["C-303"]));

  it("does not mutate the input catalog", () => {
    const rooms = createRooms();
    const copy = structuredClone(rooms);
    filterRooms(rooms, { attendees: 10, equipment: ["projector"] });
    expect(rooms).toEqual(copy);
  });
});