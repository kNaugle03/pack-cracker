import type { SetOption, TcgOption } from "@lib/pack/pack.types";

type PackControlsProps = {
  tcgOptions: TcgOption[];
  setOptions: SetOption[];
  selectedTcg: string;
  selectedSetCode: string;
  isLoading: boolean;
  onTcgChange: (tcgId: string) => void;
  onSetChange: (setCode: string) => void;
  onGeneratePack: () => void;
};

export function PackControls({
  tcgOptions,
  setOptions,
  selectedTcg,
  selectedSetCode,
  isLoading,
  onTcgChange,
  onSetChange,
  onGeneratePack,
}: PackControlsProps) {
  return (
    <aside className="fixed right-0 top-0 z-20 flex h-screen w-72 flex-col border-l border-zinc-800 bg-zinc-950 p-5 shadow-2xl">
      <div>
        <h1 className="text-lg font-bold text-zinc-100">Pack Cracker</h1>
        <p className="mt-1 text-xs text-zinc-500">
          Prototype pack generator
        </p>
      </div>

      <div className="mt-8 space-y-5">
        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
            TCG
          </span>
          <select
            value={selectedTcg}
            onChange={(event) => onTcgChange(event.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-amber-500"
          >
            {tcgOptions.map((tcg) => (
              <option key={tcg.id} value={tcg.id}>
                {tcg.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Set
          </span>
          <select
            value={selectedSetCode}
            onChange={(event) => onSetChange(event.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-amber-500"
          >
            {setOptions.map((set) => (
              <option key={set.code} value={set.code}>
                {set.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={onGeneratePack}
          disabled={isLoading}
          className="w-full rounded-lg bg-amber-500 px-4 py-3 text-sm font-bold text-zinc-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Generating..." : "Generate Pack"}
        </button>
      </div>

      <div className="mt-auto border-t border-zinc-800 pt-4 text-xs text-zinc-500">
        Current prototype: 14 random cards from selected set.
      </div>
    </aside>
  );
}