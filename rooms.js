// rooms.js — room catalog (fictional data only)
import { buildRequest } from "./time.js";
import { DATE } from "./config.js";

const booking = (s, e) => buildRequest(DATE, s, e);

// Factory: returns a NEW independent catalog on every call (no shared state)
export function createRooms() {
  return [
    {
      id: "A-101",
      name: "Lecture Room A-101",
      capacity: 30,
      equipment: ["projector", "whiteboard"],
      blocked: false,
      bookings: [booking("14:00", "15:00"), booking("11:00", "12:00")],
    },
    {
      id: "B-202",
      name: "Seminar Room B-202",
      capacity: 12,
      equipment: ["whiteboard"],
      blocked: false,
      bookings: [booking("13:00", "14:30")],
    },
    {
      id: "C-303",
      name: "Computer Lab C-303",
      capacity: 24,
      equipment: ["computers", "projector"],
      blocked: true,
      bookings: [],
    },
    {
      id: "D-404",
      name: "Conference Room D-404",
      capacity: 8,
      equipment: ["projector", "video-conference", "whiteboard"],
      blocked: false,
      bookings: [booking("10:30", "11:30"), booking("15:00", "16:00")],
    },
  ];
}

// AC5: recursively freezes the catalog (rooms, equipment arrays, bookings, booking objects)
export function freezeRooms(rooms) {
  for (const room of rooms) {
    for (const b of room.bookings) Object.freeze(b);
    Object.freeze(room.bookings);
    Object.freeze(room.equipment);
    Object.freeze(room);
  }
  return Object.freeze(rooms);
}
