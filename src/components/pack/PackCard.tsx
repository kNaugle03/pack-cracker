import { useState } from "react";

import { getCardImageUrl } from "../../lib/pack/getCardImageUrl";

import type { ScryfallCard } from "../../lib/pack/pack.types";

type PackCardProps = {
  card: ScryfallCard;
};

export function PackCard({ card }: PackCardProps) {
  const [isRevealed, setIsRevealed] = useState(false);

  const imageUrl = getCardImageUrl(card);

  return (
    <button
      type="button"
      onClick={() => setIsRevealed((current) => !current)}
      className="group aspect-[63/88] w-full rounded-xl border border-zinc-700 bg-zinc-950 shadow-lg transition hover:-translate-y-1 hover:border-zinc-400"
      aria-label={isRevealed ? `Hide ${card.name}` : `Reveal ${card.name}`}
    >
      <div className="relative h-full w-full overflow-hidden rounded-xl">
        {isRevealed && imageUrl ? (
          <img
            src={imageUrl}
            alt={card.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-800 to-black p-3 text-center">
            <div className="mb-3 h-12 w-12 rounded-full border border-amber-500/70" />
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-300">
              Pack Cracker
            </span>
            <span className="mt-2 text-[10px] uppercase tracking-widest text-zinc-500">
              Click to reveal
            </span>
          </div>
        )}
      </div>
    </button>
  );
}