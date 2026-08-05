// Renders controlled set and booster-product controls owned by the application.
import type { PackOption } from "./types";

type PackControlsProps = {
  setOptions: PackOption[];
  productOptions: PackOption[];
  selectedSetCode: string;
  selectedProductId: string;
  isProductSelectionAvailable: boolean;
  selectionSummary: string;
  onSetChange: (setCode: string) => void;
  onProductChange: (productId: string) => void;
};

/**
 * Renders controlled pack-setting fields and reports changes to the parent component.
 *
 * It receives both the displayed values and callbacks, so App remains the single
 * source of truth for settings that later affect pack generation.
 */
export function PackControls({
  setOptions,
  productOptions,
  selectedSetCode,
  selectedProductId,
  isProductSelectionAvailable,
  selectionSummary,
  onSetChange,
  onProductChange,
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

      <label htmlFor="product">Product</label>
      <select
        id="product"
        name="product"
        value={selectedProductId}
        onChange={(event) => onProductChange(event.target.value)}
        disabled={!isProductSelectionAvailable}
      >
        <option value="" disabled>
          Choose a product
        </option>
        {productOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <button type="button" disabled>
        Generate Pack
      </button>
      <p role="status">{selectionSummary}</p>
    </section>
  );
}
