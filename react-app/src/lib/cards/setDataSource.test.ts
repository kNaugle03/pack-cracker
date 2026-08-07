// Usage: Verifies that local card snapshots are normalized, complete, and rejected when malformed.
import { describe, expect, it } from "vitest";

import foundationsSnapshot from "../../../public/data/mtg/fdn-play-booster.json";
import { parseSetCardSnapshot } from "./setDataSource";

describe("parseSetCardSnapshot", () => {
  it("accepts the Foundations snapshot and its required dependent pools", () => {
    const snapshot = parseSetCardSnapshot(foundationsSnapshot, "fdn");

    expect(snapshot.cards).toHaveLength(371);
    expect(
      snapshot.cards.filter((card) => card.categories.includes("play-common")),
    ).toHaveLength(80);
    expect(
      snapshot.cards.filter((card) => card.setCode === "spg"),
    ).toHaveLength(10);
    expect(
      snapshot.cards.some((card) =>
        card.categories.includes("character-land"),
      ),
    ).toBe(true);
    expect(
      snapshot.cards.some((card) => card.treatments.includes("borderless")),
    ).toBe(true);
  });

  it("rejects an unexpected set code", () => {
    expect(() => parseSetCardSnapshot(foundationsSnapshot, "grn")).toThrow(
      "invalid snapshot header",
    );
  });

  it("rejects invalid card records instead of partially loading them", () => {
    const invalidSnapshot = {
      ...foundationsSnapshot,
      cards: [{ ...foundationsSnapshot.cards[0], imageUrl: "" }],
    };

    expect(() => parseSetCardSnapshot(invalidSnapshot, "fdn")).toThrow(
      "invalid normalized card record",
    );
  });
});
