export const outfits = [
  { id: "jersey", name: "Basketball jersey", level: 1 },
  { id: "scarf", name: "Garden shirt", level: 2 },
] as const;
export type OutfitId = (typeof outfits)[number]["id"];
