// Usage: Applies a validated booster recipe to normalized card data without depending on React.
import type { NormalizedCard } from "../cards/types";
import type {
  BoosterRecipe,
  BoosterSlot,
  CardCriteria,
  CardFinish,
  CollationColor,
  WeightedSelectionOption,
} from "./collation/types";
import { generatePack, type RandomSource } from "./generatePack";

/** Represents one concrete card instance inside a generated pack. */
export type GeneratedPackCard = {
  instanceId: string;
  printingId: string;
  name: string;
  setCode: string;
  collectorNumber: string;
  rarity: NormalizedCard["rarity"];
  imageUrl: string;
  slotId: string;
  finish: CardFinish;
  treatment: string;
  position: number;
};

type WeightedValue = { weight: number };

/** Identifies an eligible-pool or recipe problem that prevents pack generation. */
export class PackGenerationError extends Error {
  override name = "PackGenerationError";
}

/**
 * Generates one display-ordered pack by resolving every recipe slot.
 *
 * Cards are unique within a slot while the recipe intentionally permits the same
 * printing to appear in different slots. The caller supplies both randomness and
 * a pack ID so tests can reproduce every decision.
 */
export function generatePackFromRecipe(
  recipe: BoosterRecipe,
  availableCards: readonly NormalizedCard[],
  random: RandomSource,
  packId: string,
): GeneratedPackCard[] {
  if (availableCards.length === 0) {
    throw new PackGenerationError("The selected set has no eligible cards.");
  }

  const cardsBySlot = new Map<string, GeneratedPackCard[]>();
  let generatedIndex = 0;

  for (const slot of recipe.slots) {
    const usedPrintingIds = new Set<string>();
    const slotCards: GeneratedPackCard[] = [];
    const requiredColors = selectRequiredColors(slot, availableCards, random);

    for (let drawIndex = 0; drawIndex < slot.count; drawIndex += 1) {
      const criteria = withRequiredColor(
        resolveCriteria(slot, random),
        requiredColors[drawIndex],
      );
      const finish = resolveRequestedFinish(slot, criteria, random);
      const eligibleCards = availableCards.filter(
        (card) =>
          !usedPrintingIds.has(card.printingId) &&
          matchesCriteria(card, criteria, finish),
      );

      if (eligibleCards.length === 0) {
        const colorDetail = requiredColors[drawIndex]
          ? ` for required ${requiredColors[drawIndex]} color`
          : "";
        throw new PackGenerationError(
          `Slot "${slot.id}" has no eligible cards${colorDetail} for draw ${drawIndex + 1}.`,
        );
      }

      const [selectedCard] = generatePack(eligibleCards, 1, random);

      if (!selectedCard) {
        throw new PackGenerationError(`Slot "${slot.id}" did not select a card.`);
      }

      const selectedFinish = finish ?? preferredFinish(selectedCard);
      const treatment =
        criteria.treatments?.find((value) =>
          selectedCard.treatments.includes(value),
        ) ?? selectedCard.treatments[0];

      if (!treatment) {
        throw new PackGenerationError(
          `Card "${selectedCard.name}" has no supported treatment.`,
        );
      }

      usedPrintingIds.add(selectedCard.printingId);
      slotCards.push({
        instanceId: `${packId}:${slot.id}:${generatedIndex}`,
        printingId: selectedCard.printingId,
        name: selectedCard.name,
        setCode: selectedCard.setCode,
        collectorNumber: selectedCard.collectorNumber,
        rarity: selectedCard.rarity,
        imageUrl: selectedCard.imageUrl,
        slotId: slot.id,
        finish: selectedFinish,
        treatment,
        position: -1,
      });
      generatedIndex += 1;
    }

    cardsBySlot.set(slot.id, slotCards);
  }

  return orderCardsForDisplay(recipe, cardsBySlot);
}

/** Selects one weighted value from a percentage-style distribution. */
export function selectWeightedValue<T extends WeightedValue>(
  options: readonly T[],
  random: RandomSource,
): T {
  if (options.length === 0) {
    throw new PackGenerationError("A weighted selection must contain options.");
  }

  const randomValue = readRandom(random);
  const totalWeight = options.reduce((sum, option) => sum + option.weight, 0);
  let threshold = randomValue * totalWeight;

  for (const option of options) {
    threshold -= option.weight;

    if (threshold < 0) {
      return option;
    }
  }

  return options[options.length - 1]!;
}

function resolveCriteria(
  slot: BoosterSlot,
  random: RandomSource,
): CardCriteria {
  if (slot.selection.kind === "pool") {
    return slot.selection.criteria;
  }

  return selectWeightedValue<WeightedSelectionOption>(
    slot.selection.options,
    random,
  ).criteria;
}

function resolveRequestedFinish(
  slot: BoosterSlot,
  criteria: CardCriteria,
  random: RandomSource,
): CardFinish | undefined {
  if (slot.finishDistribution) {
    return selectWeightedValue(slot.finishDistribution, random).finish;
  }

  if (!criteria.finishes || criteria.finishes.length === 0) {
    return undefined;
  }

  if (criteria.finishes.length === 1) {
    return criteria.finishes[0];
  }

  return generatePack(criteria.finishes, 1, random)[0];
}

function matchesCriteria(
  card: NormalizedCard,
  criteria: CardCriteria,
  finish: CardFinish | undefined,
): boolean {
  return (
    criteria.setCodes.includes(card.setCode) &&
    (!criteria.rarities || criteria.rarities.includes(card.rarity)) &&
    (!finish || card.finishes.includes(finish)) &&
    (!criteria.treatments ||
      criteria.treatments.some((value) => card.treatments.includes(value))) &&
    (!criteria.categories ||
      criteria.categories.some((value) => card.categories.includes(value))) &&
    (!criteria.collationColors ||
      criteria.collationColors.includes(card.collationColor))
  );
}

/**
 * Chooses distinct colors for the first draws in a constrained common group.
 *
 * The recipe declares the Limited invariant; later draws in the same slot use
 * the ordinary eligible pool and may repeat a color or be colorless.
 */
function selectRequiredColors(
  slot: BoosterSlot,
  availableCards: readonly NormalizedCard[],
  random: RandomSource,
): CollationColor[] {
  if (!slot.colorBalance) {
    return [];
  }

  const criteria = slot.selection.kind === "pool" ? slot.selection.criteria : undefined;
  const finish = criteria ? resolveRequestedFinish(slot, criteria, random) : undefined;
  const eligibleColors = slot.colorBalance.colors.filter((color) =>
    criteria
      ? availableCards.some((card) =>
          matchesCriteria(
            card,
            { ...criteria, collationColors: [color] },
            finish,
          ),
        )
      : false,
  );

  if (eligibleColors.length < slot.colorBalance.minimumDistinctColors) {
    throw new PackGenerationError(
      `Slot "${slot.id}" cannot satisfy its ${slot.colorBalance.minimumDistinctColors}-color balance rule.`,
    );
  }

  return generatePack(
    eligibleColors,
    slot.colorBalance.minimumDistinctColors,
    random,
  );
}

/** Adds one recipe-selected color to the criteria for a constrained draw. */
function withRequiredColor(
  criteria: CardCriteria,
  color: CollationColor | undefined,
): CardCriteria {
  return color ? { ...criteria, collationColors: [color] } : criteria;
}

function preferredFinish(card: NormalizedCard): CardFinish {
  return card.finishes.includes("nonfoil")
    ? "nonfoil"
    : card.finishes[0] ?? "nonfoil";
}

function orderCardsForDisplay(
  recipe: BoosterRecipe,
  cardsBySlot: ReadonlyMap<string, GeneratedPackCard[]>,
): GeneratedPackCard[] {
  const nextIndexBySlot = new Map<string, number>();

  return recipe.displayRows.flat().map((slotId, position) => {
    const slotCards = cardsBySlot.get(slotId);
    const slotIndex = nextIndexBySlot.get(slotId) ?? 0;
    const card = slotCards?.[slotIndex];

    if (!card) {
      throw new PackGenerationError(
        `Display layout could not resolve slot "${slotId}".`,
      );
    }

    nextIndexBySlot.set(slotId, slotIndex + 1);
    return { ...card, position };
  });
}

function readRandom(random: RandomSource): number {
  const value = random();

  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new RangeError(
      "Random source must return a finite number from 0 (inclusive) to 1 (exclusive).",
    );
  }

  return value;
}
