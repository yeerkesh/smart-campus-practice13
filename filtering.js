// filtering.js — pure room filtering (F1, F2). No DOM, no mutation.
export function filterRooms(rooms, { attendees = 0, equipment = [] } = {}) {
  return rooms.filter(
    (room) =>
      room.capacity >= attendees &&                           // F1
      equipment.every((item) => room.equipment.includes(item)) // F2
  );
}