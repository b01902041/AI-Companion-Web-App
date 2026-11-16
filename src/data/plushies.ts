import { Plush } from "./types";
import { skins } from "./skins";
// Replace these paths with your own transparent PNGs. One image per character.
export const plushies: Plush[] = [
  {
    id: "pooh",
    name: "Pooh",
    image: "/plushies/pooh.png",
    description:
      "A small bear with a very big heart. Collector of cozy moments, honey biscuits, and everything you tell him.",
    personality: "Gentle soul · Thoughtful listener",
    friendshipLevel: 5,
    friendshipXP: 68,
    streak: 5,
    mood: "Content & cozy",
    currentSkin: "classic",
    skins,
    color: "#edd6ac",
    topicAffinity: [
      { name: "Work", value: 65, color: "#8e9b78" },
      { name: "Love", value: 20, color: "#dba2a0" },
      { name: "Self-care", value: 18, color: "#c6b1cf" },
      { name: "Creativity", value: 12, color: "#dfbb74" },
    ],
  },
  {
    id: "clover",
    name: "Clover",
    image: "/plushies/clover.png",
    description:
      "A daydreaming bunny who finds a little magic in the ordinary. Always ready for one more chapter.",
    personality: "Dreamer · Curious explorer",
    friendshipLevel: 3,
    friendshipXP: 42,
    streak: 3,
    mood: "A little dreamy",
    currentSkin: "classic",
    skins,
    color: "#e9d2ce",
    topicAffinity: [
      { name: "Creativity", value: 48, color: "#dfbb74" },
      { name: "Self-care", value: 32, color: "#c6b1cf" },
    ],
  },
  {
    id: "moss",
    name: "Moss",
    image: "/plushies/moss.png",
    description:
      "Your unhurried little garden friend. Thinks a cup of tea and a deep breath can fix almost anything.",
    personality: "Easygoing · Plant enthusiast",
    friendshipLevel: 2,
    friendshipXP: 25,
    streak: 2,
    mood: "Happily unhurried",
    currentSkin: "classic",
    skins,
    color: "#d5ddc4",
    topicAffinity: [
      { name: "Self-care", value: 54, color: "#c6b1cf" },
      { name: "Love", value: 12, color: "#dba2a0" },
    ],
  },
  {
    id: "miso",
    name: "Miso",
    image: "/plushies/miso.png",
    description:
      "A tiny cat with grand plans. A little mischievous, secretly soft, and deeply committed to afternoon naps.",
    personality: "Playful spirit · Nap expert",
    friendshipLevel: 4,
    friendshipXP: 81,
    streak: 4,
    mood: "Feeling curious",
    currentSkin: "classic",
    skins,
    color: "#e5c6ae",
    topicAffinity: [
      { name: "Work", value: 30, color: "#8e9b78" },
      { name: "Creativity", value: 42, color: "#dfbb74" },
    ],
  },
];
