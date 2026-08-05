// Usage: Verifies the pure pack engine's deterministic selection and invariant behavior.
import { describe, expect, it } from "vitest";

import { generatePack, type RandomSource } from "./generatePack";

/**
 * Creates a predictable random source for tests that need to control each draw.
 *
 * @param values Random values returned in order.
 * @returns A random source that fails clearly when a test requests too many values.
 */
function sequenceRandom(values: readonly number[]): RandomSource {
  let currentIndex = 0;

  return () => {
    const value = values[currentIndex];
    currentIndex += 1;

    if (value === undefined) {
      throw new Error("Test random source ran out of values.");
    }

    return value;
  };
}

describe("generatePack", () => {
  const cards = ["Alpha", "Beta", "Gamma", "Delta"];

  it("uses the supplied random source to select cards in a predictable order", () => {
    const pack = generatePack(cards, 3, sequenceRandom([0.99, 0.5, 0]));

    expect(pack).toEqual(["Delta", "Beta", "Alpha"]);
  });

  it("selects unique cards without changing the source array", () => {
    const sourceCards = [...cards];
    const pack = generatePack(sourceCards, sourceCards.length, () => 0);

    expect(pack).toHaveLength(sourceCards.length);
    expect(new Set(pack)).toHaveLength(sourceCards.length);
    expect(sourceCards).toEqual(cards);
  });

  it("returns an empty pack without calling the random source when pack size is zero", () => {
    const pack = generatePack(cards, 0, () => {
      throw new Error("Randomness should not be needed for an empty pack.");
    });

    expect(pack).toEqual([]);
  });

  it("rejects invalid pack sizes", () => {
    expect(() => generatePack(cards, -1, Math.random)).toThrow(RangeError);
    expect(() => generatePack(cards, 1.5, Math.random)).toThrow(RangeError);
    expect(() => generatePack(cards, cards.length + 1, Math.random)).toThrow(
      RangeError,
    );
  });

  it("rejects random values outside the expected range", () => {
    expect(() => generatePack(cards, 1, () => -0.1)).toThrow(RangeError);
    expect(() => generatePack(cards, 1, () => 1)).toThrow(RangeError);
    expect(() => generatePack(cards, 1, () => Number.NaN)).toThrow(RangeError);
  });
});
