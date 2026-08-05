<!-- Usage: Defines the agreed product behavior, learning constraints, and current completion criteria. -->

# Requirements

## Product direction

- Build a standalone Vite, React, and TypeScript frontend for Pack Cracker.
- Begin with Magic: The Gathering and one booster product.
- Use the Astro application as evidence of product behavior, not as the React architecture.
- Keep the interface accessible through semantic controls, logical headings, and meaningful image text.

## Completed static phase

- Render the Pack Cracker identity, set control, product control, and disabled Generate Pack button.
- Define a minimal `Card` type with `id`, `name`, `imageUrl`, and a constrained rarity.
- Keep four to six typed fixture cards separate from `App`.
- Render every fixture through `PackGrid` and `PackCard`, using `card.id` as the React key.
- Render “No cards in this pack.” for an empty collection.
- Keep fixture ownership in `App` and pass data downward through typed props.

## Completed interaction phase

- Render face-down cards as keyboard-accessible buttons.
- Let a user reveal and hide one card at a time.
- Store revealed card IDs in `App` so the pack can reveal all cards through the same data flow.
- Derive whether every card is revealed from the cards and revealed IDs; do not store that derived answer as state.
- Keep card images, names, and rarity hidden until a card is revealed.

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

## Current set-collation phase

- Treat Play Booster as a product family with set-specific collation rather than one universal recipe.
- Store each supported set's rules in a JSON file named with its normalized set code.
- Resolve collation from set code first and product type second.
- Model pool and weighted slot selections as a discriminated union.
- Keep published percentages exact and identify unpublished distributions instead of estimating them.
- Validate slot IDs, slot counts, total playable-card count, and percentage distributions before using a recipe.
- Permit duplicates across different slots for now because Wizards does not publish a complete physical duplicate policy for Foundations.
- Add other booster product types to the recipe union only when those products enter scope.

## Current exclusions

Do not add effects, routing, remote requests, a backend, global state, performance abstractions, or unsupported set/product recipes during the set-collation phase.
