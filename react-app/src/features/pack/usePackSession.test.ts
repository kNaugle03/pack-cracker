// Usage: Verifies the reducer transitions that keep active-pack state separate from history.
import { describe, expect, it } from "vitest";

import type { GeneratedPackCard } from "../../lib/pack/generatePackFromRecipe";
import type { PackHistoryEntry } from "./types";
import {
  createInitialPackSessionState,
  packSessionReducer,
} from "./usePackSession";

const pack: GeneratedPackCard[] = [
  {
    instanceId: "pack-1:rare-or-mythic:0",
    printingId: "printing-1",
    name: "Test Rare",
    setCode: "fdn",
    collectorNumber: "1",
    rarity: "rare",
    imageUrl: "https://example.test/card.jpg",
    slotId: "rare-or-mythic",
    finish: "nonfoil",
    treatment: "default",
    position: 0,
  },
];

const historyEntry: PackHistoryEntry = {
  id: "pack-1",
  sequence: 1,
  setCode: "fdn",
  setName: "Foundations",
  productId: "play-booster",
  generatedAt: "2026-08-07T00:00:00.000Z",
  cards: pack,
};

describe("packSessionReducer", () => {
  it("starts with persisted history but no active pack", () => {
    const state = createInitialPackSessionState([historyEntry]);

    expect(state.currentPack).toEqual([]);
    expect(state.history).toEqual([historyEntry]);
    expect(state.revealedCardIds.size).toBe(0);
  });

  it("replaces the active pack, records history, and resets reveal state", () => {
    const previousState = {
      ...createInitialPackSessionState(),
      revealedCardIds: new Set(["old-card"]),
    };
    const state = packSessionReducer(previousState, {
      type: "generation-succeeded",
      pack,
      historyEntry,
    });

    expect(state.currentPack).toBe(pack);
    expect(state.history).toEqual([historyEntry]);
    expect(state.revealedCardIds.size).toBe(0);
  });

  it("only adds reveals and preserves history when resetting the active pack", () => {
    const generatedState = packSessionReducer(createInitialPackSessionState(), {
      type: "generation-succeeded",
      pack,
      historyEntry,
    });
    const revealedState = packSessionReducer(generatedState, {
      type: "reveal-card",
      cardId: pack[0]!.instanceId,
    });
    const resetState = packSessionReducer(revealedState, { type: "reset-pack" });

    expect(revealedState.revealedCardIds.has(pack[0]!.instanceId)).toBe(true);
    expect(resetState.currentPack).toEqual([]);
    expect(resetState.revealedCardIds.size).toBe(0);
    expect(resetState.history).toEqual([historyEntry]);
  });
});
