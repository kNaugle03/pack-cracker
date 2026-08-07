// Usage: Rejects malformed booster recipes before they can be used by the pack engine.
import type {
  BoosterRecipe,
  BoosterSlot,
  FinishDistributionOption,
  WeightedSelectionOption,
} from "./types";

const PERCENT_TOTAL = 100;
const ROUNDING_TOLERANCE = 0.1;

/** Identifies a configuration error in a set-specific booster recipe. */
export class CollationValidationError extends Error {
  override name = "CollationValidationError";
}

/**
 * Verifies slot counts, unique slot IDs, and percentage distributions for one recipe.
 *
 * @param recipe The booster recipe to validate.
 * @throws {CollationValidationError} When the recipe cannot produce its declared card count.
 */
export function validateBoosterRecipe(recipe: BoosterRecipe): void {
  if (
    !Number.isInteger(recipe.playableCardCount) ||
    recipe.playableCardCount <= 0
  ) {
    throw new CollationValidationError(
      "Playable card count must be a positive integer.",
    );
  }

  const slotIds = new Set<string>();
  let slotCardCount = 0;

  for (const slot of recipe.slots) {
    if (!Number.isInteger(slot.count) || slot.count <= 0) {
      throw new CollationValidationError(
        `Slot "${slot.id}" must have a positive integer count.`,
      );
    }

    if (slotIds.has(slot.id)) {
      throw new CollationValidationError(`Slot ID "${slot.id}" is duplicated.`);
    }

    slotIds.add(slot.id);
    slotCardCount += slot.count;

    if (slot.selection.cardSelection !== "uniform-simulation") {
      throw new CollationValidationError(
        `Slot "${slot.id}" must declare its card-selection policy.`,
      );
    }

    if (slot.selection.kind === "weighted") {
      validatePercentageDistribution(
        slot.selection.options,
        `Slot "${slot.id}" selection`,
      );
    }

    if (slot.finishDistribution) {
      validatePercentageDistribution(
        slot.finishDistribution,
        `Slot "${slot.id}" finish distribution`,
      );
    }

    validateColorBalance(slot);
  }

  if (slotCardCount !== recipe.playableCardCount) {
    throw new CollationValidationError(
      `Recipe declares ${recipe.playableCardCount} playable cards but its slots total ${slotCardCount}.`,
    );
  }

  validateDisplayRows(recipe);
}

/** Verifies the simple, pool-based color constraints used by Limited products. */
function validateColorBalance(slot: BoosterSlot): void {
  if (!slot.colorBalance) {
    return;
  }

  const { colors, minimumDistinctColors } = slot.colorBalance;

  if (
    slot.selection.kind !== "pool" ||
    slot.finishDistribution ||
    !Number.isInteger(minimumDistinctColors) ||
    minimumDistinctColors <= 0 ||
    minimumDistinctColors > slot.count ||
    minimumDistinctColors > colors.length ||
    new Set(colors).size !== colors.length
  ) {
    throw new CollationValidationError(
      `Slot "${slot.id}" has an invalid color balance rule.`,
    );
  }
}

/** Verifies that the visual layout consumes every configured slot exactly once. */
function validateDisplayRows(recipe: BoosterRecipe): void {
  const configuredCounts = new Map(
    recipe.slots.map((slot) => [slot.id, slot.count]),
  );
  const displayedCounts = new Map<string, number>();

  if (recipe.displayRows.length === 0 || recipe.displayRows.some((row) => row.length === 0)) {
    throw new CollationValidationError("Display rows must contain at least one slot.");
  }

  for (const slotId of recipe.displayRows.flat()) {
    if (!configuredCounts.has(slotId)) {
      throw new CollationValidationError(
        `Display layout references unknown slot ID "${slotId}".`,
      );
    }

    displayedCounts.set(slotId, (displayedCounts.get(slotId) ?? 0) + 1);
  }

  for (const [slotId, count] of configuredCounts) {
    if (displayedCounts.get(slotId) !== count) {
      throw new CollationValidationError(
        `Display layout must reference slot "${slotId}" exactly ${count} time(s).`,
      );
    }
  }
}

function validatePercentageDistribution(
  options: readonly (WeightedSelectionOption | FinishDistributionOption)[],
  label: string,
): void {
  if (options.length === 0) {
    throw new CollationValidationError(`${label} must contain options.`);
  }

  for (const option of options) {
    if (!Number.isFinite(option.weight) || option.weight <= 0) {
      throw new CollationValidationError(
        `${label} contains a non-positive or non-finite weight.`,
      );
    }
  }

  const total = options.reduce((sum, option) => sum + option.weight, 0);

  if (Math.abs(total - PERCENT_TOTAL) > ROUNDING_TOLERANCE) {
    throw new CollationValidationError(
      `${label} weights total ${total}, not ${PERCENT_TOTAL}.`,
    );
  }
}
