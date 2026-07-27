import type {
  ScryfallCard,
  ScryfallSet,
} from "../../api/scryfall/scryfall.types";

export type MtgSetJsonFile = {
  source: "scryfall";
  cachedAt: string;
  setCode: string;
  set: ScryfallSet;
  cardCount: number;
  cards: ScryfallCard[];
};

export type MtgSetResult = {
  source: "local-json" | "scryfall-api";
  fileUrl: string;
  data: MtgSetJsonFile;
};