import { Friend, GuestEntry } from "./types";
export const friends: Friend[] = [
  {
    id: "mia",
    name: "Mia",
    room: "Mia’s Cottage",
    buddyId: "clover",
    color: "#dca39a",
    note: "Probably reading by the window",
  },
  {
    id: "emma",
    name: "Emma",
    room: "Emma’s Room",
    buddyId: "moss",
    color: "#9da88a",
    note: "The kettle is always on",
  },
  {
    id: "alex",
    name: "Alex",
    room: "Alex’s Hideout",
    buddyId: "miso",
    color: "#c5ad86",
    note: "A tiny hideaway for big ideas",
  },
];
export const guestbook: GuestEntry[] = [
  {
    id: "1",
    name: "Emma",
    text: "Leaving a little sunshine on your doorstep. Your room is so cozy!",
    sticker: "sun",
  },
  {
    id: "2",
    name: "Alex",
    text: "Came for the tea, stayed for the company.",
    sticker: "flower",
  },
];
