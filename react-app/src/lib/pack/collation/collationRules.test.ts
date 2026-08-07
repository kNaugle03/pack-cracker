// Usage: Verifies set-code lookup and the declared Foundations Play Booster invariants.
import { describe, expect, it } from "vitest";

import { getBoosterRecipe, getCollationRules } from "./collationRules";
import type { PlayBoosterRecipe } from "./types";
import {
  CollationValidationError,
  validateBoosterRecipe,
} from "./validateBoosterRecipe";

describe("collation rules", () => {
  it("looks up Foundations rules without depending on set-code casing", () => {
    expect(getCollationRules("FDN")?.setCode).toBe("fdn");
    expect(getCollationRules("fdn")?.setName).toBe(
      "Magic: The Gathering Foundations",
    );
  });

  it("returns undefined for a set without a configured Play Booster", () => {
    expect(getCollationRules("grn")).toBeUndefined();
    expect(getBoosterRecipe("grn", "play-booster")).toBeUndefined();
  });

  it("maps Foundations to a valid fourteen-card Play Booster recipe", () => {
    const recipe = getBoosterRecipe("fdn", "play-booster");

    expect(recipe?.productType).toBe("play-booster");
    expect(recipe?.playableCardCount).toBe(14);
    expect(recipe?.slots.reduce((sum, slot) => sum + slot.count, 0)).toBe(14);
    expect(recipe?.slots.find((slot) => slot.id === "common")?.colorBalance)
      .toMatchObject({ minimumDistinctColors: 4 });
    expect(() => validateBoosterRecipe(recipe!)).not.toThrow();
  });

  it("rejects a recipe whose slots do not match its declared card count", () => {
    const invalidRecipe: PlayBoosterRecipe = {
      productType: "play-booster",
      displayName: "Invalid Play Booster",
      playableCardCount: 14,
      duplicatePolicy: "allow-across-slots",
      displayRows: [["common", "common", "common", "common", "common", "common"]],
      slots: [
        {
          id: "common",
          label: "Common",
          count: 6,
          selection: {
            kind: "pool",
            cardSelection: "uniform-simulation",
            criteria: { setCodes: ["test"], rarities: ["common"] },
          },
        },
      ],
    };

    expect(() => validateBoosterRecipe(invalidRecipe)).toThrow(
      CollationValidationError,
    );
  });

  it("rejects a weighted distribution that does not total one hundred percent", () => {
    const invalidRecipe: PlayBoosterRecipe = {
      productType: "play-booster",
      displayName: "Invalid Play Booster",
      playableCardCount: 1,
      duplicatePolicy: "allow-across-slots",
      displayRows: [["wildcard"]],
      slots: [
        {
          id: "wildcard",
          label: "Wildcard",
          count: 1,
          selection: {
            kind: "weighted",
            cardSelection: "uniform-simulation",
            options: [
              {
                id: "common",
                label: "Common",
                weight: 50,
                criteria: { setCodes: ["test"], rarities: ["common"] },
              },
            ],
          },
        },
      ],
    };

    expect(() => validateBoosterRecipe(invalidRecipe)).toThrow(
      CollationValidationError,
    );
  });
});
