// Renders the static set and booster-product controls that will gain interaction in a later milestone.
/** Renders static set and product controls until controlled settings are introduced in Milestone 4. */
export function PackControls() {
  return (
    <section className="pack-controls" aria-labelledby="pack-options-heading">
      <h2 id="pack-options-heading">Pack options</h2>

      <label htmlFor="set">Set</label>
      <select id="set" name="set" defaultValue="foundations">
        <option value="foundations">Foundations</option>
      </select>

      <label htmlFor="product">Product</label>
      <select id="product" name="product" defaultValue="play-booster">
        <option value="play-booster">Play Booster</option>
      </select>

      <button type="button" disabled>
        Generate Pack
      </button>
      <p role="status">Choose a set to begin.</p>
    </section>
  );
}
