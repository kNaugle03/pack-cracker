// Usage: Defines small UI-facing pack option and session-history contracts.
import type { GeneratedPackCard } from "../../lib/pack/generatePackFromRecipe";

export type Card = {
  id: string;
  name: string;
  imageUrl: string;
  rarity: "common" | "uncommon" | "rare" | "mythic";
};

/** Represents one selectable pack setting while real set data is not loaded yet. */
export type PackOption = {
  value: string;
  label: string;
};

/** Stores one generated pack using JSON-safe values suitable for sessionStorage. */
export type PackHistoryEntry = {
  id: string;
  sequence: number;
  setCode: string;
  setName: string;
  productId: string;
  generatedAt: string;
  cards: GeneratedPackCard[];
};
