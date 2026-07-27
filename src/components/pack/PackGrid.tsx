import { PackCard } from "./PackCard";

import type { ScryfallCard } from "../../lib/pack/pack.types";

type PackGridProps = {
  cards: ScryfallCard[];
};

export function PackGrid({ cards }: PackGridProps) {
  if (cards.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center rounded-2xl border border-dashed border-zinc-700 bg-zinc-950/60 p-8 text-center">
        <div>
          <h2 className="text-xl font-semibold text-zinc-100">
            No pack generated yet
          </h2>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            Choose a TCG and set, then generate a prototype pack.
          </p>
        </div>
      </div>
    );
  }

  return (
    <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-7">
      {cards.map((card) => (
        <PackCard key={card.id} card={card} />
      ))}
    </section>
  );
}