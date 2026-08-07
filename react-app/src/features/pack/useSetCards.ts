// Usage: Owns the asynchronous lifecycle for loading one set's normalized card pool.
import { useEffect, useState } from "react";

import { loadSetCards } from "../../lib/cards/setDataSource";
import type { NormalizedCard } from "../../lib/cards/types";

export type SetCardsState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; cards: NormalizedCard[] }
  | { status: "empty" }
  | { status: "error"; message: string };

/** Loads cards when the selected set changes and ignores superseded requests. */
export function useSetCards(setCode: string): SetCardsState {
  const [state, setState] = useState<SetCardsState>({ status: "idle" });

  useEffect(() => {
    if (!setCode) {
      setState({ status: "idle" });
      return;
    }

    const controller = new AbortController();
    setState({ status: "loading" });

    loadSetCards(setCode, controller.signal)
      .then((cards) => {
        if (!controller.signal.aborted) {
          setState(
            cards.length > 0 ? { status: "success", cards } : { status: "empty" },
          );
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setState({
          status: "error",
          message:
            error instanceof Error ? error.message : "Card data could not be loaded.",
        });
      });

    return () => controller.abort();
  }, [setCode]);

  return state;
}
