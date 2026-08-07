<!-- Usage: Defines the agreed product behavior, learning constraints, and current completion criteria. -->

# Requirements

## Product direction

- Build a standalone Vite, React, and TypeScript frontend for Pack Cracker.
- Begin with Magic: The Gathering and one booster product.
- Use the Astro application as evidence of product behavior, not as the React architecture.
- Keep the interface accessible through semantic controls, logical headings, and meaningful image text.
- Present pack opening as a single full-screen application rather than a scrolling card gallery.

## Completed learning phases

- Render the Pack Cracker identity, set control, product control, and disabled Generate Pack button.
- Define a minimal `Card` type with `id`, `name`, `imageUrl`, and a constrained rarity.
- Keep four to six typed fixture cards separate from `App`.
- Render every fixture through `PackGrid` and `PackCard`, using `card.id` as the React key.
- Render “No cards in this pack.” for an empty collection.
- Keep fixture ownership in `App` and pass data downward through typed props.
- Render face-down cards as keyboard-accessible buttons.
- Practice local and lifted reveal state, including the earlier Reveal All exercise.
- Keep card images, names, and rarity hidden until a card is revealed.

The fixture grid, arbitrary revealed-card IDs, reversible reveal exercise, and Reveal All action remain useful completed lessons. They are superseded product behavior and must not constrain the revised sequential interface.

## Completed controlled-settings phase

- Keep the selected set and product values in `App` state.
- Pass the selected values and typed callbacks down to `PackControls`.
- Start with a set prompt; enable product selection only after a set is selected.
- Clear the product value when the set changes so future set-specific product options remain valid.
- Derive the configuration message from the selected values instead of storing a second status value in state.
- Keep Generate Pack disabled until pack generation is introduced in a later milestone.

## Completed pack-engine phase

- Keep pack selection in plain TypeScript under `react-app/src/lib/pack`.
- Accept a caller-supplied random source so tests can control selection order.
- Select a requested number of unique values without mutating the source collection.
- Reject invalid pack sizes and invalid random values explicitly.
- Cover the engine's deterministic selection, uniqueness, immutability, empty-pack, and error behavior with focused Vitest tests.
- Do not connect the engine to Generate Pack until a real booster recipe exists.

## Completed set-collation phase

- Treat Play Booster as a product family with set-specific collation rather than one universal recipe.
- Store each supported set's rules in a JSON file named with its normalized set code.
- Resolve collation from set code first and product type second.
- Model pool and weighted slot selections as a discriminated union, and identify uniform card choice as a simulation when print-sheet odds are unpublished.
- Distinguish Draft, Set, Play, and Collector Booster families without assuming that one family's slots or constraints apply to another.
- For Foundations Play Boosters, select the six dedicated common slots from the published 80-card common pool and guarantee at least four of W, U, B, R, and G.
- Keep Foundations common dual lands in the land pool rather than the dedicated common pool.
- Keep published percentages exact and identify unpublished distributions instead of estimating them.
- Validate slot IDs, slot counts, total playable-card count, and percentage distributions before using a recipe.
- Permit duplicates across different slots for now because Wizards does not publish a complete physical duplicate policy for Foundations.
- Add concrete recipes for other products only when their set-specific published rules enter scope.

## Current sequential-opening phase

### Session behavior

- Generate the complete pack before beginning its reveal sequence.
- Store the active pack, `currentCardIndex`, and `isCurrentCardRevealed` in the focused session reducer.
- Derive the active card from `currentPack[currentCardIndex]`.
- Derive Opened Cards from `currentPack.slice(0, currentCardIndex)` rather than storing a duplicate array.
- Derive completion when a non-empty pack's current index reaches its length.
- Start every generated pack on its first face-down card with an empty Opened Cards collection.
- Do not provide Reveal All or any other full active-pack reveal action.

### Card and button interaction

- Clicking a face-down active card reveals that card.
- Clicking a face-up active card moves it to Opened Cards and shows the next card face down.
- Show `Reveal Card` while the active card is face down.
- When the active card is face up, show `Next Card`; it moves that card to Opened Cards and automatically reveals the next card.
- On the final face-up card, show `Finish Pack`; it moves that card to Opened Cards and completes the pack exactly once.
- Preserve keyboard equivalence for pointer actions and move focus to the next active card when it appears.
- Keep set and product controls locked until the active pack is complete.
- Offer `Open Another Pack` after completion.

### Reveal order

Recipes describe a presentation-neutral `revealOrder` rather than visual rows. Foundations reveals six dedicated commons, the common-or-Special-Guest card, three uncommons, the nonfoil wildcard, the dedicated rare/mythic, the foil wildcard, and the land. The common-or-Special-Guest card is the seventh common-family card; the nonfoil wildcard is the flex slot.

### Full-screen layout

- Use a compact header and a desktop workspace ordered `Opened Cards / Active Pack / Controls`.
- Keep the active card stack as the visual focus and show opened cards as smaller, read-only thumbnails.
- Keep configuration in a fixed right panel on desktop.
- Replace that panel with a focus-managed right drawer on narrow screens.
- Keep the primary reveal action visible beneath the active card when the phone drawer is closed.
- Use a fixed seven-column, two-row Opened Cards tray on phones.
- Prevent ordinary document scrolling at supported viewport sizes.
- Permit internal controls-drawer scrolling at extreme zoom or unusually short viewport heights so controls remain reachable.

### History boundary

- Add a pack to session history only after the final card completes the opening.
- Do not expose an incomplete pack through a history preview.
- It is acceptable for a refresh to discard an incomplete pack during this milestone.
- Keep completed history records JSON-safe for later Drupal persistence.

## Acceptance and future verification

- Opened Cards always contains precisely the cards before `currentCardIndex`, in recipe reveal order.
- The Foundations sequence contains exactly fourteen cards and ends with the land.
- Direct card interaction and the primary button follow their distinct advance behavior.
- Completing the pack records history once; repeated events cannot duplicate the entry.
- Configuration cannot replace an incomplete opening.
- Representative desktop and phone viewports have no document scrollbar.
- The phone drawer traps focus while open, closes with Escape, and restores focus to its trigger.
- Lint, unit tests, type-checking, and the production build pass after implementation.

## Current exclusions

Do not add routing, remote backend work, global state, opened-thumbnail previews, persistence for incomplete openings, speculative performance abstractions, or unsupported set/product recipes during the sequential-opening rework. Motion and the rare/mythic sunburst remain Milestone 11 work.
