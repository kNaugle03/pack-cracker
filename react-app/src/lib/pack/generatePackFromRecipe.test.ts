// Usage: Verifies real recipe resolution, weighted boundaries, slot uniqueness, and display order.
import { describe, expect, it } from "vitest";

import foundationsSnapshot from "../../../public/data/mtg/fdn-play-booster.json";
import { parseSetCardSnapshot } from "../cards/setDataSource";
import { getBoosterRecipe } from "./collation/collationRules";
import {
  generatePackFromRecipe,
  PackGenerationError,
  selectWeightedValue,
} from "./generatePackFromRecipe";

const foundationsCards = parseSetCardSnapshot(
  foundationsSnapshot,
  "fdn",
).cards;
const foundationsRecipe = getBoosterRecipe("fdn", "play-booster")!;

describe("generatePackFromRecipe", () => {
  it("generates a fourteen-card Foundations pack in the requested 4/5/5 order", () => {
    const pack = generatePackFromRecipe(
      foundationsRecipe,
      foundationsCards,
      () => 0,
      "test-pack",
    );

    expect(pack).toHaveLength(14);
    expect(pack.map((card) => card.position)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13,
    ]);
    expect(pack.slice(0, 4).map((card) => card.slotId)).toEqual([
      "rare-or-mythic",
      "nonfoil-wildcard",
      "foil-wildcard",
      "uncommon",
    ]);
    expect(pack.at(-1)?.slotId).toBe("land");
    expect(pack[2]?.finish).toBe("traditional-foil");
  });

  it("does not repeat a printing within a multi-card slot", () => {
    const pack = generatePackFromRecipe(
      foundationsRecipe,
      foundationsCards,
      () => 0,
      "unique-pack",
    );
    const commons = pack.filter((card) => card.slotId === "common");
    const uncommons = pack.filter((card) => card.slotId === "uncommon");

    expect(new Set(commons.map((card) => card.printingId))).toHaveLength(6);
    expect(new Set(uncommons.map((card) => card.printingId))).toHaveLength(3);
  });

  it("keeps the six dedicated common slots in the published four-color balance", () => {
    const pack = generatePackFromRecipe(
      foundationsRecipe,
      foundationsCards,
      () => 0,
      "balanced-pack",
    );
    const commons = pack.filter((card) => card.slotId === "common");
    const colors = new Set(
      commons.flatMap((card) => {
        const color = foundationsCards.find(
          (source) => source.printingId === card.printingId,
        )?.collationColor;
        return color ? [color] : [];
      }),
    );

    expect(
      [...colors].filter((color) =>
        ["white", "blue", "black", "red", "green"].includes(color),
      ),
    ).toHaveLength(4);
    expect(commons).toHaveLength(6);
  });

  it("keeps common dual lands out of the dedicated common slots", () => {
    const pack = generatePackFromRecipe(
      foundationsRecipe,
      foundationsCards,
      () => 0.99,
      "common-pool-pack",
    );
    const commonDualIds = new Set(
      foundationsCards
        .filter((card) => card.categories.includes("common-dual-land"))
        .map((card) => card.printingId),
    );

    expect(
      pack
        .filter((card) => card.slotId === "common")
        .some((card) => commonDualIds.has(card.printingId)),
    ).toBe(false);
  });

  it("fails clearly when the card pool cannot meet the common color guarantee", () => {
    const missingThreeColors = foundationsCards.filter(
      (card) => !["black", "red", "green"].includes(card.collationColor),
    );

    expect(() =>
      generatePackFromRecipe(
        foundationsRecipe,
        missingThreeColors,
        () => 0,
        "unbalanced-pack",
      ),
    ).toThrow('Slot "common" cannot satisfy its 4-color balance rule.');
  });

  it("fails clearly when a required slot has no eligible pool", () => {
    const cardsWithoutUncommons = foundationsCards.filter(
      (card) => card.rarity !== "uncommon",
    );

    expect(() =>
      generatePackFromRecipe(
        foundationsRecipe,
        cardsWithoutUncommons,
        () => 0,
        "invalid-pack",
      ),
    ).toThrow(PackGenerationError);
  });
});

describe("selectWeightedValue", () => {
  const options = [
    { id: "common", weight: 78 },
    { id: "uncommon", weight: 12.8 },
    { id: "rare", weight: 7.7 },
    { id: "mythic", weight: 1.5 },
  ];

  it("uses inclusive lower boundaries for the next weighted range", () => {
    expect(selectWeightedValue(options, () => 0).id).toBe("common");
    expect(selectWeightedValue(options, () => 0.78).id).toBe("uncommon");
    expect(selectWeightedValue(options, () => 0.999).id).toBe("mythic");
  });

  it("rejects invalid randomness", () => {
    expect(() => selectWeightedValue(options, () => 1)).toThrow(RangeError);
  });
});
