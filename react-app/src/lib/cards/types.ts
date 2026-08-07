// Usage: Defines the normalized card-data contract shared by loaders, pack rules, and UI state.
import type {
  CardFinish,
  CardRarity,
  CollationColor,
} from "../pack/collation/types";

/** Contains only the printing metadata required to collate and display a card. */
export type NormalizedCard = {
  printingId: string;
  name: string;
  setCode: string;
  collectorNumber: string;
  rarity: CardRarity;
  imageUrl: string;
  finishes: CardFinish[];
  treatments: string[];
  categories: string[];
  collationColor: CollationColor;
};

/** Describes the local, versioned data snapshot loaded for one supported set. */
export type SetCardSnapshot = {
  version: 2;
  setCode: string;
  productId: "play-booster";
  sources: string[];
  cards: NormalizedCard[];
};
