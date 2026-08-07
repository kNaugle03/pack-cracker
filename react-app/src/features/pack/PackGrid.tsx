// Usage: Renders a generated pack in recipe-defined rows and coordinates reveal actions.
import { PackCard } from "./PackCard";
import type { GeneratedPackCard } from "../../lib/pack/generatePackFromRecipe";

type PackGridProps = {
  cards: GeneratedPackCard[];
  rowLengths: readonly number[];
  revealedCardIds: ReadonlySet<string>;
  emptyMessage: string;
  onRevealCard: (cardId: string) => void;
  onRevealAllCards: () => void;
};

/**
 * Renders the pack collection and coordinates pack-level reveal actions.
 *
 * The component derives whether every card is revealed from props instead of
 * storing a second, potentially stale state value.
 */
export function PackGrid({
  cards,
  rowLengths,
  revealedCardIds,
  emptyMessage,
  onRevealCard,
  onRevealAllCards,
}: PackGridProps) {
  const areAllCardsRevealed =
    cards.length > 0 &&
    cards.every((card) => revealedCardIds.has(card.instanceId));
  let nextCardIndex = 0;
  const cardRows = rowLengths.map((length) => {
    const row = cards.slice(nextCardIndex, nextCardIndex + length);
    nextCardIndex += length;
    return row;
  });

  return (
    <section className="pack-grid" aria-labelledby="pack-heading">
      <h2 id="pack-heading">Your pack</h2>
      {cards.length === 0 ? (
        <p>{emptyMessage}</p>
      ) : (
        <>
          <div className="pack-grid__actions">
            <button
              type="button"
              onClick={onRevealAllCards}
              disabled={areAllCardsRevealed}
            >
              Reveal all
            </button>
          </div>
          <div className="pack-grid__cards">
            {cardRows.map((row, rowIndex) => (
              <div
                className={`pack-grid__row pack-grid__row--${rowIndex + 1}`}
                key={`row-${rowIndex + 1}`}
              >
                {row.map((card) => (
                  <PackCard
                    key={card.instanceId}
                    card={card}
                    isRevealed={revealedCardIds.has(card.instanceId)}
                    onReveal={() => onRevealCard(card.instanceId)}
                  />
                ))}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
