// Renders a collection of cards, or the pack's empty state, from a typed cards prop.
import { PackCard } from "./PackCard";
import type { Card } from "./types";

type PackGridProps = {
  cards: Card[];
  revealedCardIds: ReadonlySet<string>;
  onToggleCardReveal: (cardId: string) => void;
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
  revealedCardIds,
  onToggleCardReveal,
  onRevealAllCards,
}: PackGridProps) {
  const areAllCardsRevealed =
    cards.length > 0 && cards.every((card) => revealedCardIds.has(card.id));

  return (
    <section className="pack-grid" aria-labelledby="pack-heading">
      <h2 id="pack-heading">Your pack</h2>
      {cards.length === 0 ? (
        <p>No cards in this pack.</p>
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
            {cards.map((card) => (
              <PackCard
                key={card.id}
                card={card}
                isRevealed={revealedCardIds.has(card.id)}
                onToggleReveal={() => onToggleCardReveal(card.id)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
