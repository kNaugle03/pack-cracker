<!-- Usage: Describes Pack Cracker's intended structure, ownership boundaries, and data flow. -->

# Architecture

## Applications

The repository currently contains two application contexts:

- The root Astro implementation is a working reference for existing product behavior, Scryfall access, and caching.
- `react-app/` is the standalone Vite, React, and TypeScript learning rebuild.

The React rebuild should preserve useful product requirements without copying Astro-specific routing or data patterns.

## Initial React component tree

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

Fixture data flows downward from `App` to `PackGrid`, then one card at a time to `PackCard`. Components do not mutate card objects.

## Pack engine

`react-app/src/lib/pack/generatePack.ts` contains the first framework-independent engine operation.

- `generatePack` is generic and does not import React or UI card types.
- The caller supplies a random source, which keeps the function deterministic in tests.
- It selects unique values without changing the source array.
- It does not yet know about rarities, products, or real booster-slot rules.

## Set-specific booster collation

Wizards describes Play Boosters as following a general pattern whose exact slots and percentages may change between sets. The implementation therefore uses this lookup path:

```text
selected set code
└── set collation JSON
    └── product type
        └── booster recipe
            └── pool or weighted slots
```

`react-app/src/lib/pack/collation/fdn.json` is the first supported recipe. It records the simplified Foundations Play Booster's 14 playable cards and one non-playable insert. Percentages come from Wizards' official Foundations product article; fields without published percentages are marked as unpublished rather than inferred.

`collationRulesBySetCode` maps normalized set codes to their JSON rules. `getCollationRules` performs case-insensitive set lookup, while `getBoosterRecipe` resolves a product within that set. A set such as GRN, which predates Play Boosters, does not receive a fabricated Play Booster recipe.

The `productType` discriminator currently supports `play-booster`. Draft, Collector, Jumpstart, and other booster shapes can be added to the `BoosterRecipe` union later without changing set-code lookup.

### Research conclusion

Play Booster collation is not uniform across releases:

- Murders at Karlov Manor has 6–7 commons and a 12.5% chance that the seventh common is replaced by a Special Guest or The List card.
- Outlaws of Thunder Junction has 5–6 commons, a 20% List replacement, and a guaranteed Breaking News card.
- Bloomburrow returns to 6–7 commons with a 1.5% Special Guest replacement and a seasonal full-art land distribution.
- Foundations has its own exact rare, wildcard, and land distributions.
- Aetherdrift changes the wildcard and foil distributions again and removes ad cards from the non-playable insert.

Sources are recorded in the decision log and alongside each JSON rule.

## Deferred boundaries

- Applying recipes to normalized card data will follow the asynchronous data boundary.
- Asynchronous data access will receive its own boundary when remote loading is introduced.
- A TypeScript backend will be added only when remote data access and caching justify it.
