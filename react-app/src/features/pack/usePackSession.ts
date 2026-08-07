// Usage: Coordinates the active pack, one-way reveals, generation errors, and session history.
import { useEffect, useReducer, useState } from "react";

import type { NormalizedCard } from "../../lib/cards/types";
import { getBoosterRecipe } from "../../lib/pack/collation/collationRules";
import {
  generatePackFromRecipe,
  type GeneratedPackCard,
} from "../../lib/pack/generatePackFromRecipe";
import type { RandomSource } from "../../lib/pack/generatePack";
import {
  getSessionStorage,
  loadPackHistory,
  savePackHistory,
} from "./history/historyStorage";
import type { PackHistoryEntry } from "./types";

export type PackSessionState = {
  currentPack: GeneratedPackCard[];
  revealedCardIds: ReadonlySet<string>;
  history: PackHistoryEntry[];
  generationError: string | null;
};

export type PackSessionAction =
  | {
      type: "generation-succeeded";
      pack: GeneratedPackCard[];
      historyEntry: PackHistoryEntry;
    }
  | { type: "generation-failed"; message: string }
  | { type: "reveal-card"; cardId: string }
  | { type: "reveal-all" }
  | { type: "reset-pack" };

const storage = getSessionStorage();

/** Initializes reducer state once from validated, tab-scoped browser history. */
export function createInitialPackSessionState(
  history: PackHistoryEntry[] = loadPackHistory(storage),
): PackSessionState {
  return {
    currentPack: [],
    revealedCardIds: new Set(),
    history,
    generationError: null,
  };
}

/** Applies the small set of transitions that define one pack-opening session. */
export function packSessionReducer(
  state: PackSessionState,
  action: PackSessionAction,
): PackSessionState {
  switch (action.type) {
    case "generation-succeeded":
      return {
        currentPack: action.pack,
        revealedCardIds: new Set(),
        history: [...state.history, action.historyEntry],
        generationError: null,
      };
    case "generation-failed":
      return { ...state, generationError: action.message };
    case "reveal-card": {
      if (state.revealedCardIds.has(action.cardId)) {
        return state;
      }

      return {
        ...state,
        revealedCardIds: new Set(state.revealedCardIds).add(action.cardId),
      };
    }
    case "reveal-all":
      return {
        ...state,
        revealedCardIds: new Set(
          state.currentPack.map((card) => card.instanceId),
        ),
      };
    case "reset-pack":
      return {
        ...state,
        currentPack: [],
        revealedCardIds: new Set(),
        generationError: null,
      };
  }
}

/** Exposes user-focused pack actions while keeping storage side effects outside the reducer. */
export function usePackSession() {
  const [state, dispatch] = useReducer(
    packSessionReducer,
    undefined,
    createInitialPackSessionState,
  );
  const [historyStorageFailed, setHistoryStorageFailed] = useState(false);

  useEffect(() => {
    setHistoryStorageFailed(!savePackHistory(storage, state.history));
  }, [state.history]);

  /** Generates a pack, resets its reveal state, and records a public history snapshot. */
  function generatePack(
    setCode: string,
    setName: string,
    productId: string,
    cards: readonly NormalizedCard[],
    random: RandomSource = Math.random,
  ): void {
    try {
      const recipe = getBoosterRecipe(setCode, productId);

      if (!recipe) {
        throw new Error(`No ${productId} recipe is configured for ${setName}.`);
      }

      const packId = createPackId();
      const pack = generatePackFromRecipe(recipe, cards, random, packId);
      const nextSequence =
        Math.max(0, ...state.history.map((entry) => entry.sequence)) + 1;
      const historyEntry: PackHistoryEntry = {
        id: packId,
        sequence: nextSequence,
        setCode,
        setName,
        productId,
        generatedAt: new Date().toISOString(),
        cards: pack,
      };

      dispatch({ type: "generation-succeeded", pack, historyEntry });
    } catch (error: unknown) {
      dispatch({
        type: "generation-failed",
        message:
          error instanceof Error ? error.message : "The pack could not be generated.",
      });
    }
  }

  return {
    ...state,
    historyStorageFailed,
    generatePack,
    revealCard: (cardId: string) =>
      dispatch({ type: "reveal-card", cardId }),
    revealAll: () => dispatch({ type: "reveal-all" }),
    resetPack: () => dispatch({ type: "reset-pack" }),
  };
}

/** Creates a unique browser-local identifier without making pack generation impure. */
function createPackId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `pack-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
