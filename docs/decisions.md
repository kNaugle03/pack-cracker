<!-- Usage: Records durable technical decisions so future contributors understand what was chosen and why. -->

# Architecture decisions

## React rebuild location

**Decision:** Build the React application in `react-app/`.

**Reason:** The repository root already contains the Astro implementation. A separate location prevents the learning rebuild from overwriting useful product and backend-reference code.

## Frontend stack

**Decision:** Use Vite, React, and TypeScript with the standard React TypeScript template.

**Reason:** This provides a small, conventional baseline that keeps the entry path and TypeScript behavior easy to inspect.

## Feature-oriented pack files

**Decision:** Keep `PackControls`, `PackGrid`, `PackCard`, the card type, and fixtures together under `src/features/pack`.

**Reason:** These files share one product responsibility, while the application-level header remains a general component.

## Static fixtures before external data

**Decision:** Begin with a minimal UI-owned `Card` model and hardcoded fixtures.

**Reason:** This teaches typed props and one-way data flow without coupling the component tree to Scryfall's larger response shape or asynchronous behavior.

## Delay speculative structure

**Decision:** Do not create empty service, backend, state, or pack-engine folders.

**Reason:** Each boundary should be introduced alongside the concrete milestone that explains its purpose.

## Astro comparison for the static phase

**Decision:** Retain the Pack Cracker identity, Foundations set, and simulated-pack framing from the Astro reference, but do not migrate its behavior or layout implementation.

**Reason:** The React rebuild's current milestone is a static, MTG-only component tree. The Astro TCG selector, API request, random 14-card generation, loading status, card reveal behavior, and Tailwind-specific layout belong to later milestones. The root favicon assets are not required for the static learning objective.

## Revealed-card state ownership

**Decision:** Store revealed card IDs in `App` and pass each card's derived revealed value and toggle callback through `PackGrid` to `PackCard`.

**Reason:** A local `isRevealed` value inside each `PackCard` is sufficient for individual reveal, but it cannot support Reveal all without adding imperative coordination. Lifted state gives the pack one source of truth and keeps `PackCard` focused on rendering one card and reporting an interaction.

## Controlled pack settings

**Decision:** Keep selected set and product values in `App`, and pass values, options, and callbacks to `PackControls`.

**Reason:** Controlled inputs give the application one source of truth for settings that will later determine pack generation. Resetting the product when the set changes prevents stale, incompatible selections when real set-specific product options are introduced.

## Pure pack-engine boundary

**Decision:** Start the engine with one generic `generatePack` function that accepts a card-like collection, pack size, and injected random source.

**Reason:** This keeps selection logic independent of React and makes tests deterministic without mocking global randomness. It is intentionally smaller than a real booster engine: rarities, weighted slots, duplicate policies, and product recipes belong to Milestone 6.

## Set-specific Play Booster recipes

**Decision:** Store collation by normalized set code, then by booster product type. Begin with `fdn.json` and do not create a Play Booster rule for sets that did not have that product.

**Reason:** Wizards states that Play Boosters follow a general pattern but may change from set to set. Published examples confirm material differences in common counts, bonus sheets, wildcard odds, land distributions, List replacements, and non-playable inserts. A universal Play Booster recipe would either be inaccurate or accumulate set-specific conditionals.

Official references:

- [What Are Play Boosters?](https://magic.wizards.com/en/news/making-magic/what-are-play-boosters)
- [Collecting Murders at Karlov Manor](https://magic.wizards.com/en/news/feature/collecting-murders-at-karlov-manor)
- [Collecting Outlaws of Thunder Junction](https://magic.wizards.com/en/news/feature/collecting-outlaws-of-thunder-junction)
- [Collecting Bloomburrow](https://magic.wizards.com/en/news/feature/collecting-bloomburrow)
- [Collecting Foundations](https://magic.wizards.com/en/news/feature/collecting-foundations)
- [Collecting Aetherdrift](https://magic.wizards.com/en/news/feature/collecting-aetherdrift)

## Foundations simplification boundary

**Decision:** Model all fourteen playable Foundations slots and every percentage Wizards publishes, but leave the foil wildcard as an unweighted pool and mark the token/art-card distribution as unpublished.

**Reason:** The official Foundations article lists the eligible foil wildcard range and token/art insert but does not publish their internal percentages. Recording unknown values explicitly avoids inventing physical collation behavior. Duplicates are allowed across different slots until Wizards data or observed requirements justify a more restrictive policy.
