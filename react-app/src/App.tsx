// Composes the Pack Cracker page and owns the fixture card data passed down to the pack feature.
import { useState } from "react";

import { Header } from "./components/Header";
import { PackControls } from "./features/pack/PackControls";
import { PackGrid } from "./features/pack/PackGrid";
import { fixtureCards } from "./features/pack/cards.fixture";
import type { PackOption } from "./features/pack/types";

const setOptions: PackOption[] = [
  { value: "fdn", label: "Foundations" },
];

const productOptions: PackOption[] = [
  { value: "play-booster", label: "Play Booster" },
];

/**
 * Owns the current pack's fixture data, revealed-card IDs, and selected pack settings.
 *
 * Keeping reveal state here allows pack-level actions, such as Reveal all, to update
 * every card through the same one-way data flow.
 */
export default function App() {
  const [revealedCardIds, setRevealedCardIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [selectedSetCode, setSelectedSetCode] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");

  const selectedSetLabel = setOptions.find(
    (option) => option.value === selectedSetCode,
  )?.label;
  const selectedProductLabel = productOptions.find(
    (option) => option.value === selectedProductId,
  )?.label;
  const isProductSelectionAvailable = selectedSetCode !== "";
  const selectionSummary = !selectedSetLabel
    ? "Choose a set to begin."
    : !selectedProductLabel
      ? "Choose a product to continue."
      : `${selectedSetLabel} ${selectedProductLabel} is selected. Pack generation arrives in a later milestone.`;

  /**
   * Adds or removes one stable card ID without mutating the existing state set.
   *
   * @param cardId The fixture card identifier whose revealed state should change.
   */
  function toggleCardReveal(cardId: string) {
    setRevealedCardIds((currentIds) => {
      const nextIds = new Set(currentIds);

      if (nextIds.has(cardId)) {
        nextIds.delete(cardId);
      } else {
        nextIds.add(cardId);
      }

      return nextIds;
    });
  }

  /** Reveals every card in the current fixture pack. */
  function revealAllCards() {
    setRevealedCardIds(new Set(fixtureCards.map((card) => card.id)));
  }

  /**
   * Stores the chosen set and clears the product so future set-specific products cannot stay selected.
   *
   * @param setCode The set option selected in PackControls.
   */
  function handleSetChange(setCode: string) {
    setSelectedSetCode(setCode);
    setSelectedProductId("");
  }

  /**
   * Stores the chosen product after PackControls reports a user selection.
   *
   * @param productId The product option selected in PackControls.
   */
  function handleProductChange(productId: string) {
    setSelectedProductId(productId);
  }

  return (
    <>
      <Header />
      <main>
        <PackControls
          setOptions={setOptions}
          productOptions={productOptions}
          selectedSetCode={selectedSetCode}
          selectedProductId={selectedProductId}
          isProductSelectionAvailable={isProductSelectionAvailable}
          selectionSummary={selectionSummary}
          onSetChange={handleSetChange}
          onProductChange={handleProductChange}
        />
        <PackGrid
          cards={fixtureCards}
          revealedCardIds={revealedCardIds}
          onToggleCardReveal={toggleCardReveal}
          onRevealAllCards={revealAllCards}
        />
      </main>
    </>
  );
}
