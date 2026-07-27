// Defines the minimal shared card model needed by the static pack feature.
export type Card = {
  id: string;
  name: string;
  imageUrl: string;
  rarity: "common" | "uncommon" | "rare" | "mythic";
};
