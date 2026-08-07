// Usage: Renders the selected set, current product, generation action, and loading feedback.
import type { PackOption } from "./types";

type PackControlsProps = {
  setOptions: PackOption[];
  selectedSetCode: string;
  selectionSummary: string;
  onSetChange: (setCode: string) => void;
  onGeneratePack: () => void;
  canGeneratePack: boolean;
  hasCurrentPack: boolean;
};

/**
 * Renders controlled pack-setting fields and reports changes to the parent component.
 *
 * It receives both the displayed values and callbacks, so App remains the single
 * source of truth for settings that later affect pack generation.
 */
export function PackControls({
  setOptions,
  selectedSetCode,
  selectionSummary,
  onSetChange,
  onGeneratePack,
  canGeneratePack,
  hasCurrentPack,
}: PackControlsProps) {
  return (
    <section className="pack-controls" aria-labelledby="pack-options-heading">
      <h2 id="pack-options-heading">Pack options</h2>

      <label htmlFor="set">Set</label>
      <select
        id="set"
        name="set"
        value={selectedSetCode}
        onChange={(event) => onSetChange(event.target.value)}
      >
        <option value="" disabled>
          Choose a set
        </option>
        {setOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <p className="pack-controls__product">
        <span>Product</span>
        <strong>Play Booster</strong>
      </p>

      <button type="button" onClick={onGeneratePack} disabled={!canGeneratePack}>
        {hasCurrentPack ? "Open another pack" : "Generate pack"}
      </button>
      <p role="status">{selectionSummary}</p>
    </section>
  );
}
