import { Plush } from "./types";
const topics = [
  { name: "Work", value: 24, color: "#496fc6" },
  { name: "Feelings", value: 92, color: "#e76f9e" },
  { name: "Daily Life", value: 65, color: "#d87518" },
  { name: "Hobbies", value: 46, color: "#6e50b1" },
  { name: "Wellness", value: 70, color: "#41950f" },
];
const collection = [
  ["pooh", "Chocolate", "bear", 3],
  ["clover", "Stella", "star-bunny", 1],
  ["penguin", "Pebble", "penguin", 1],
  ["cake-bunny", "Cupcake", "cake-bunny", 1],
  ["moss", "Bluebell", "elephant", 1],
  ["lion", "Sunny", "lion", 1],
  ["miso", "Cocoa", "dog", 1],
  ["pistachio", "Pistachio", "pistachio", 1],
  ["egg", "Eggy", "egg", 1],
  ["croissant", "Butter", "croissant", 1],
  ["peach", "Peaches", "peach", 1],
] as const;
export const plushies: Plush[] = collection.map(([id, name, asset, level]) => ({
  id,
  name,
  image: `/art/${asset}.webp`,
  originalPhoto: `/photos/${asset}.webp`,
  description: "A little friend, always here for you.",
  personality: "Gentle soul · Thoughtful listener",
  friendshipLevel: level,
  friendshipXP: id === "pooh" ? 73 : 35,
  streak: 5,
  mood: "Content & cozy",
  currentSkin: "classic",
  skins: [],
  color: "#edd6ac",
  topicAffinity: topics.map((t) => ({ ...t })),
}));
