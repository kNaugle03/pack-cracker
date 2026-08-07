// Usage: Composes the selected set, asynchronous card pool, and active pack-opening session.
import { useState } from "react";

import { Header } from "./components/Header";
import { PackControls } from "./features/pack/PackControls";
import { PackGrid } from "./features/pack/PackGrid";
import { usePackSession } from "./features/pack/usePackSession";
import { useSetCards } from "./features/pack/useSetCards";
import type { PackOption } from "./features/pack/types";
import { getBoosterRecipe } from "./lib/pack/collation/collationRules";

const setOptions: PackOption[] = [
  { value: "fdn", label: "Foundations" },
];

const productId = "play-booster";

/**
 * Connects the user-visible pack-opening flow without giving components direct
 * knowledge of card loading or booster collation.
 */
export default function App() {
  const [selectedSetCode, setSelectedSetCode] = useState("");
  const setCards = useSetCards(selectedSetCode);
  const packSession = usePackSession();
  const selectedSet = setOptions.find((option) => option.value === selectedSetCode);
  const recipe = getBoosterRecipe(selectedSetCode, productId);
  const canGeneratePack = setCards.status === "success" && Boolean(recipe);
  const selectionSummary = packSession.generationError
    ? packSession.generationError
    : !selectedSet
      ? "Choose a set to begin."
      : setCards.status === "loading"
        ? `Loading ${selectedSet.label} cards…`
        : setCards.status === "error"
          ? setCards.message
          : setCards.status === "empty"
            ? "This set does not have eligible cards yet."
            : "Ready to generate a Play Booster.";
  const emptyMessage = !selectedSet
    ? "Choose a set, then generate a pack."
    : setCards.status === "loading"
      ? "Loading the eligible card pool…"
      : "Generate a pack to begin revealing cards.";

  /**
   * Stores the chosen set and clears the active pack so a new selection never
   * leaves cards from a different set on screen.
   *
   * @param setCode The set option selected in PackControls.
   */
  function handleSetChange(setCode: string) {
    setSelectedSetCode(setCode);
    packSession.resetPack();
  }

  /** Generates a real recipe-driven pack only after the selected card pool is ready. */
  function handleGeneratePack() {
    if (setCards.status === "success" && selectedSet) {
      packSession.generatePack(
        selectedSetCode,
        selectedSet.label,
        productId,
        setCards.cards,
      );
    }
  }

  return (
    <>
      <Header />
      <main>
        <PackControls
          setOptions={setOptions}
          selectedSetCode={selectedSetCode}
          selectionSummary={selectionSummary}
          onSetChange={handleSetChange}
          onGeneratePack={handleGeneratePack}
          canGeneratePack={canGeneratePack}
          hasCurrentPack={packSession.currentPack.length > 0}
        />
        <PackGrid
          cards={packSession.currentPack}
          rowLengths={recipe?.displayRows.map((row) => row.length) ?? []}
          revealedCardIds={packSession.revealedCardIds}
          emptyMessage={emptyMessage}
          onRevealCard={packSession.revealCard}
          onRevealAllCards={packSession.revealAll}
        />
      </main>
    </>
  );
}
