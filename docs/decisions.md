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

**Status:** Superseded by “Sequential active-card state” below. Retained as a record of the Milestone 3 learning exercise.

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

## Product-family rules and published color constraints

**Decision:** Represent Draft, Set, Play, and Collector Boosters as distinct recipe types, but create a concrete set recipe only when its published rules and eligible card pool are available. Put Limited color requirements on the relevant multi-card slot rather than on every product.

**Reason:** Draft Boosters and Play Boosters have different public color guarantees: Draft common groups target all five colors, while Play Boosters guarantee four of five colors among six dedicated common slots. Set and Collector Boosters are not Limited-balanced products. This keeps the engine honest about product differences while avoiding fabricated recipes. Foundations' Play common category contains the published 80 eligible commons; its ten common dual lands are reserved for the land slot.

Official references:

- [Play Booster Discord Q&A](https://magic.wizards.com/en/news/announcements/play-booster-discord-q-and-a)
- [What Are Play Boosters?](https://magic.wizards.com/en/news/making-magic/what-are-play-boosters)
- [Collecting Foundations](https://magic.wizards.com/en/news/feature/collecting-foundations)
- [Project Booster Fun](https://magic.wizards.com/en/news/making-magic/project-booster-fun-2019-07-20)

## Recipe-defined reveal order

**Decision:** Replace the visual `displayRows` recipe field with a presentation-neutral `revealOrder` that references every generated slot instance exactly once. Foundations reveals six dedicated commons, its common-or-Special-Guest card, three uncommons, the nonfoil wildcard, the dedicated rare/mythic, the foil wildcard, and the land.

**Reason:** Collation rules decide what a pack contains, while the interface decides how to display it. Encoding 4/5/5 row geometry in the recipe coupled correct pack generation to a superseded desktop layout. A stable reveal order serves sequential opening, completed history, and future layouts without putting CSS concerns in the pack engine.

## Sequential active-card state

**Decision:** Reopen Milestone 9 and replace arbitrary revealed-card IDs with `currentCardIndex` and `isCurrentCardRevealed`. Derive the active card, Opened Cards, and completion from the generated pack and index. Remove Reveal All from the current product.

**Reason:** Only one card is active in the revised opening experience. Index-based state makes the two supported interactions explicit: a card click advances to the next hidden card, while the primary action advances and reveals the next card. Deriving Opened Cards avoids maintaining a second card array that could disagree with the original generated order.

This decision supersedes the earlier revealed-card ownership decision and the recipe-defined 4/5/5 presentation. It does not erase those completed learning exercises.

## Full-screen responsive workspace

**Decision:** Use a no-page-scroll workspace ordered `Opened Cards / Active Pack / Controls` on desktop. Keep configuration in a fixed right rail, move it to a focus-managed right drawer on phones, and render opened phone thumbnails in a fixed seven-column, two-row tray. Keep the primary reveal action visible outside the phone drawer.

**Reason:** Sequential opening needs one dominant card rather than fourteen equally prominent cards. Fixed regions prevent layout movement as cards are opened, while the phone drawer preserves enough room for the active card. Internal drawer scrolling remains an accessibility fallback for high zoom and unusually short viewports.

## Completed packs enter history

**Decision:** Add a generated pack to session history only when its final card has moved into Opened Cards. Do not persist an incomplete opening across refreshes in this milestone.

**Reason:** Recording a pack at generation would allow the future history preview to expose cards the user has not opened. Completion-based insertion prevents spoilers, keeps active-pack and historical-preview state separate, and avoids adding in-progress persistence before it is needed.
