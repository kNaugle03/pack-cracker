// Usage: Provides the framework-independent card-selection function used by future pack recipes.

/** Supplies a random value in the range from 0 (inclusive) to 1 (exclusive). */
export type RandomSource = () => number;

/**
 * Selects a pack of unique cards without mutating the available-card pool.
 *
 * The caller supplies randomness so production code can use `Math.random` later
 * while tests can use a predictable source. This function intentionally has no
 * knowledge of card games, rarities, or booster-slot rules.
 *
 * @typeParam T The card-like value to select.
 * @param availableCards The cards eligible for this pack.
 * @param packSize The number of unique cards to select.
 * @param random A source that returns a finite value from 0 (inclusive) to 1 (exclusive).
 * @returns A new array containing the selected cards in draw order.
 * @throws {RangeError} When the requested pack cannot be formed or randomness is invalid.
 */
export function generatePack<T>(
  availableCards: readonly T[],
  packSize: number,
  random: RandomSource,
): T[] {
  if (!Number.isInteger(packSize) || packSize < 0) {
    throw new RangeError("Pack size must be a non-negative integer.");
  }

  if (packSize > availableCards.length) {
    throw new RangeError("Pack size cannot exceed the number of available cards.");
  }

  const remainingCards = [...availableCards];
  const pack: T[] = [];

  while (pack.length < packSize) {
    const randomValue = random();

    if (
      !Number.isFinite(randomValue) ||
      randomValue < 0 ||
      randomValue >= 1
    ) {
      throw new RangeError(
        "Random source must return a finite number from 0 (inclusive) to 1 (exclusive).",
      );
    }

    const selectedIndex = Math.floor(randomValue * remainingCards.length);
    const [selectedCard] = remainingCards.splice(selectedIndex, 1);

    if (selectedCard === undefined) {
      throw new Error("Random selection did not resolve to an available card.");
    }

    pack.push(selectedCard);
  }

  return pack;
}
