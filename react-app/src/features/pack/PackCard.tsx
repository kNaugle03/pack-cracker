// Usage: Displays one generated card as a one-way, keyboard-accessible reveal control.
import type { GeneratedPackCard } from "../../lib/pack/generatePackFromRecipe";

type PackCardProps = {
  card: GeneratedPackCard;
  isRevealed: boolean;
  onReveal: () => void;
};

/**
 * Renders one card as an accessible reveal button.
 *
 * The component receives reveal state from the pack session. A revealed card
 * remains face up, so subsequent clicks intentionally do not change its state.
 */
export function PackCard({
  card,
  isRevealed,
  onReveal,
}: PackCardProps) {
  return (
    <article className="pack-card">
      <button
        className="pack-card__button"
        type="button"
        onClick={() => {
          if (!isRevealed) {
            onReveal();
          }
        }}
        aria-label={isRevealed ? `${card.name} is revealed` : "Reveal card"}
        tabIndex={isRevealed ? -1 : undefined}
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
      <div
        className="pack-card__details"
        aria-hidden={!isRevealed}
        data-revealed={isRevealed}
      >
        <h3>{card.name}</h3>
        <p>{card.rarity}</p>
      </div>
    </article>
  );
}
