// Usage: Loads and validates normalized set snapshots without exposing Scryfall response shapes to React.
import type {
  CardFinish,
  CardRarity,
  CollationColor,
} from "../pack/collation/types";
import type { NormalizedCard, SetCardSnapshot } from "./types";

const snapshotPathsBySetCode = {
  fdn: "data/mtg/fdn-play-booster.json",
} as const;

export type LoadableSetCode = keyof typeof snapshotPathsBySetCode;

/** Loads normalized cards for a supported set from the application's local data boundary. */
export async function loadSetCards(
  setCode: string,
  signal?: AbortSignal,
): Promise<NormalizedCard[]> {
  const normalizedCode = setCode.toLowerCase();

  if (!Object.hasOwn(snapshotPathsBySetCode, normalizedCode)) {
    throw new Error(`No card data is configured for set "${setCode}".`);
  }

  const path = snapshotPathsBySetCode[normalizedCode as LoadableSetCode];
  const response = await fetch(`${import.meta.env.BASE_URL}${path}`, { signal });

  if (!response.ok) {
    throw new Error(
      `Card data could not be loaded (${response.status} ${response.statusText}).`,
    );
  }

  return parseSetCardSnapshot(await response.json(), normalizedCode).cards;
}

/** Validates untrusted JSON before it becomes normalized application data. */
export function parseSetCardSnapshot(
  value: unknown,
  expectedSetCode: string,
): SetCardSnapshot {
  if (!isRecord(value)) {
    throw new Error("Card data must be a JSON object.");
  }

  if (
    value.version !== 2 ||
    value.setCode !== expectedSetCode ||
    value.productId !== "play-booster" ||
    !isStringArray(value.sources) ||
    !Array.isArray(value.cards)
  ) {
    throw new Error("Card data has an unsupported or invalid snapshot header.");
  }

  const cards = value.cards.filter(isNormalizedCard);

  if (cards.length !== value.cards.length) {
    throw new Error("Card data contains an invalid normalized card record.");
  }

  return {
    version: 2,
    setCode: expectedSetCode,
    productId: "play-booster",
    sources: value.sources,
    cards,
  };
}

/** Narrows a JSON value to the normalized card contract used by pack generation. */
function isNormalizedCard(value: unknown): value is NormalizedCard {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value.printingId) &&
    isNonEmptyString(value.name) &&
    isNonEmptyString(value.setCode) &&
    isNonEmptyString(value.collectorNumber) &&
    isCardRarity(value.rarity) &&
    isNonEmptyString(value.imageUrl) &&
    Array.isArray(value.finishes) &&
    value.finishes.length > 0 &&
    value.finishes.every(isCardFinish) &&
    isStringArray(value.treatments) &&
    value.treatments.length > 0 &&
    isStringArray(value.categories) &&
    value.categories.length > 0 &&
    isCollationColor(value.collationColor)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isNonEmptyString);
}

function isCardRarity(value: unknown): value is CardRarity {
  return ["common", "uncommon", "rare", "mythic"].includes(String(value));
}

function isCardFinish(value: unknown): value is CardFinish {
  return value === "nonfoil" || value === "traditional-foil";
}

function isCollationColor(value: unknown): value is CollationColor {
  return [
    "white",
    "blue",
    "black",
    "red",
    "green",
    "colorless",
    "multicolor",
  ].includes(String(value));
}
