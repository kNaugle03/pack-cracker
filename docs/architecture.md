<!-- Usage: Describes Pack Cracker's intended structure, ownership boundaries, and data flow. -->

# Architecture

## Applications

The repository currently contains two application contexts:

- The root Astro implementation is a working reference for existing product behavior, Scryfall access, and caching.
- `react-app/` is the standalone Vite, React, and TypeScript learning rebuild.

The React rebuild should preserve useful product requirements without copying Astro-specific routing or data patterns.

## Completed learning component tree

```text
App
├── Header
├── PackControls
└── PackGrid
    └── PackCard
```

- `App` composes the page and owns the fixture card collection.
- `Header` renders application identity and introductory content.
- `PackControls` renders the static set and product controls.
- `PackGrid` renders the card collection or its empty state.
- `PackCard` displays one card.

Fixture data flows downward from `App` to `PackGrid`, then one card at a time to `PackCard`. Components do not mutate card objects. This tree records the completed static and arbitrary-reveal exercises; `PackGrid` is superseded by the sequential Milestone 9 workspace.

## Target sequential component tree

```text
App
├── Header
└── Pack workspace
    ├── OpenedCards
    ├── PackStage
    │   ├── ActivePackCard
    │   └── Primary reveal action
    └── PackControls
```

- `App` connects the selected set, loaded card pool, recipe, and pack-session actions.
- `OpenedCards` receives a derived, read-only slice of the active pack and renders small thumbnails.
- `PackStage` renders one active card, the visual stack behind it, the empty/completed state, and the dynamic primary action.
- `ActivePackCard` reports card clicks but does not own session state.
- `PackControls` owns no selection state; it renders the controlled set/product inputs, generation status, history entry point, and responsive drawer behavior.

On desktop the workspace is ordered `Opened Cards / Active Pack / Controls`. On narrow screens the active stage remains primary, Opened Cards becomes a fixed two-row tray, and configuration moves into a right-side overlay drawer. The primary reveal action remains visible outside that drawer.

## Pack engine

`react-app/src/lib/pack/generatePack.ts` contains the first framework-independent selection primitive, while `generatePackFromRecipe.ts` applies set-specific recipe slots.

- `generatePack` is generic and does not import React or UI card types.
- The caller supplies a random source, which keeps the function deterministic in tests.
- It selects unique values without changing the source array.
- Recipe execution handles rarities, weighted slots, finishes, color balance, duplicates, and presentation order without importing React.

## Set-specific booster collation

Wizards describes Play Boosters as following a general pattern whose exact slots and percentages may change between sets. The implementation therefore uses this lookup path:

```text
selected set code
└── set collation JSON
    └── product type
        └── booster recipe
            └── pool or weighted slots
```

`react-app/src/lib/pack/collation/fdn.json` is the first supported recipe. It records Foundations' 14 playable Play Booster cards and one non-playable insert. Published category percentages remain exact; individual card choice is explicitly a uniform simulation because Wizards does not publish physical print-sheet odds.

`collationRulesBySetCode` maps normalized set codes to their JSON rules. `getCollationRules` performs case-insensitive set lookup, while `getBoosterRecipe` resolves a product within that set. A set such as GRN, which predates Play Boosters, does not receive a fabricated Play Booster recipe.

The `productType` discriminator distinguishes Draft, Set, Play, and Collector Booster families. Only Foundations Play Booster has a concrete recipe today. This makes the family differences visible without inventing unsupported set recipes:

- Draft common groups can require all five colors.
- Play common groups can require four of five colors across their six dedicated common slots.
- Set and Collector Boosters carry no product-wide Limited color guarantee.

The normalized card contract includes one explicit `collationColor` bucket for these constraints. This intentionally does not use color identity, which would be misleading for multicolor and hybrid cards. Foundations also has a `play-common` category containing its published 80-card Play common pool; common dual lands remain eligible only through the land category.

### Research conclusion

Play Booster collation is not uniform across releases:

- Murders at Karlov Manor has 6–7 commons and a 12.5% chance that the seventh common is replaced by a Special Guest or The List card.
- Outlaws of Thunder Junction has 5–6 commons, a 20% List replacement, and a guaranteed Breaking News card.
- Bloomburrow returns to 6–7 commons with a 1.5% Special Guest replacement and a seasonal full-art land distribution.
- Foundations has its own exact rare, wildcard, and land distributions.
- Aetherdrift changes the wildcard and foil distributions again and removes ad cards from the non-playable insert.

Sources are recorded in the decision log and alongside each JSON rule.

### Reveal order

Collation determines which cards exist in a pack; reveal order determines how those generated instances are presented. Replace the layout-specific `displayRows` recipe field with `revealOrder`, and validate that it consumes every configured slot exactly once.

Foundations uses this order:

```text
common × 6
→ common-or-special-guest
→ uncommon × 3
→ nonfoil-wildcard
→ rare-or-mythic
→ foil-wildcard
→ land
```

The generated `position` follows this sequence so the UI and completed history records share one stable order. No recipe contains desktop grid geometry.

## Current session boundary

The implemented `usePackSession` currently owns an active generated pack, revealed-card IDs, errors, and history. Milestone 9 will replace the arbitrary revealed-ID model with these reducer values:

```ts
currentPack
currentCardIndex
isCurrentCardRevealed
history
generationError
```

The UI derives, rather than stores, the sequential views:

```ts
currentCard = currentPack[currentCardIndex]
openedCards = currentPack.slice(0, currentCardIndex)
isPackComplete = currentPack.length > 0 && currentCardIndex >= currentPack.length
```

Reducer transitions remain small and user-focused:

- Generation installs a face-down pack at index zero and does not add it to history.
- Revealing changes only the current card's face state.
- Advancing increments the index and accepts whether the next card starts hidden or revealed.
- Finishing moves beyond the final index and appends the completed pack to history exactly once.
- Reset clears the active opening without mutating completed history.

Direct active-card clicks reveal a hidden card or advance to the next hidden card. The primary action reveals a hidden card; from a revealed card it advances and automatically reveals the next card. There is no Reveal All transition.

## Full-screen shell

The application uses the dynamic viewport height and disables ordinary page overflow at supported sizes. Desktop reserves a fixed right controls rail, gives the active stage the largest flexible area, and uses the remaining left region for opened thumbnails. Card and thumbnail dimensions scale from available height so completing a fourteen-card pack does not change the shell's dimensions.

The phone controls drawer manages initial focus, traps focus while open, closes with Escape, and restores focus to its trigger. It may scroll internally when zoom or a short viewport would otherwise make controls unreachable; the document itself remains fixed.

## History handoff

The active generated pack and completed history use the same JSON-safe pack record. A pack is appended to history only when the final card is finished, preventing a preview from exposing unopened cards. The active in-progress pack is not persisted across refreshes. Milestone 10 will render the already persisted completed records without changing or replacing the active pack.

## Deferred boundaries

- Asynchronous data access will receive its own boundary when remote loading is introduced.
- A TypeScript backend will be added only when remote data access and caching justify it.
- Enlarged opened-card inspection remains optional future UI rather than part of the sequential-opening component tree.
