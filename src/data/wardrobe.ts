import { Plush } from "./types";
export const outfits = [
  {
    id: "jersey",
    name: "Basketball jersey",
    level: 1,
    image: "/art/shirt1-4e174cb121.png",
  },
  {
    id: "scarf",
    name: "Garden shirt",
    level: 2,
    image: "/art/shirt2-b2609b6cd6.png",
  },
] as const;
export type OutfitId = (typeof outfits)[number]["id"];
export function canWearOutfit(plush: Plush, id: string) {
  return plush.id === "pooh" && id === "jersey";
}
export function buddyImage(plush: Plush, fallback = plush.image) {
  return plush.outfitId === "jersey" && canWearOutfit(plush, "jersey")
    ? "/art/bear-jersey.webp"
    : fallback;
}
