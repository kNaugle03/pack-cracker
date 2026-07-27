// Displays one card's image, name, and rarity from an explicitly typed card prop.
import type { Card } from "./types";

type PackCardProps = {
  card: Card;
  isRevealed: boolean;
  onToggleReveal: () => void;
};

/**
 * Renders one card as an accessible reveal button.
 *
 * The component receives its reveal state and reports a toggle request upward;
 * it does not own state because the pack can reveal all cards at once.
 */
export function PackCard({
  card,
  isRevealed,
  onToggleReveal,
}: PackCardProps) {
  return (
    <article className="pack-card">
      <button
        className="pack-card__button"
        type="button"
        onClick={onToggleReveal}
        aria-pressed={isRevealed}
        aria-label={isRevealed ? `Hide ${card.name}` : "Reveal card"}
      >
        {isRevealed ? (
          <img src={card.imageUrl} alt={card.name} loading="lazy" />
        ) : (
          <span className="pack-card__back" aria-hidden="true">
            <span>Pack Cracker</span>
            <span>Click to reveal</span>
          </span>
        )}
      </button>
      {isRevealed ? (
        <>
          <h3>{card.name}</h3>
          <p>Rarity: {card.rarity}</p>
        </>
      ) : null}
    </article>
  );
}
