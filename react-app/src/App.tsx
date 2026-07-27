// Composes the Pack Cracker page and owns the fixture card data passed down to the pack feature.
import { useState } from "react";

import { Header } from "./components/Header";
import { PackControls } from "./features/pack/PackControls";
import { PackGrid } from "./features/pack/PackGrid";
import { fixtureCards } from "./features/pack/cards.fixture";

/**
 * Owns the current pack's fixture data and the IDs of cards the user has revealed.
 *
 * Keeping reveal state here allows pack-level actions, such as Reveal all, to update
 * every card through the same one-way data flow.
 */
export default function App() {
  const [revealedCardIds, setRevealedCardIds] = useState<Set<string>>(
    () => new Set(),
  );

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

  return (
    <>
      <Header />
      <main>
        <PackControls />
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
