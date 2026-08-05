<!-- Usage: Tracks the ordered learning milestones and prevents later features from entering the project too early. -->

# Roadmap

The roadmap follows the milestones in the React rebuild plan. Complete each milestone with the relevant lint and production-build checks before expanding the architecture for the next one.

## Foundation — Safe React baseline

**Status: Complete**

Establish and verify the standalone Vite, React, and TypeScript application in `react-app/` without replacing the Astro reference implementation.

## Milestone 1 — React entry path

**Status: Complete**

Understand the browser-to-React render path, remove the Vite demonstration UI, and build the static Pack Cracker shell.

Render path: `index.html → #root → main.tsx → createRoot → App → rendered DOM`.

## Milestone 2 — Typed static component tree

**Status: Complete**

Compose `Header`, `PackControls`, `PackGrid`, and `PackCard`; define the minimal `Card` type; and render typed fixture cards and an empty state through one-way data flow.

## Milestone 3 — Local interaction

**Status: Complete**

Make cards individually revealable, compare local card state with lifted revealed-card IDs, and add Reveal All to make the state-ownership trade-off visible. The final implementation stores revealed card IDs in `App` so individual and pack-level actions share one source of truth.

## Milestone 4 — Controlled pack settings

**Status: Complete**

Add controlled set and product inputs, practicing parent-to-child values, child-to-parent callbacks, and derived values. `App` owns both selections, clears the product when the set changes, and derives the configuration message without extra state.

## Milestone 5 — Typed pack engine

**Status: Complete**

Create a small framework-independent pack engine under `src/lib/pack` using pure functions, a supplied random source, and focused Vitest coverage. The initial `generatePack` operation selects unique values without mutating its input; real booster rules remain the next milestone.

## Milestone 6 — Set-specific booster collation

**Status: Complete**

Research official Play Booster distributions and model one simplified real recipe. Foundations now has a set-code JSON rule with discriminated pool and weighted slots, a declared duplicate policy, pack-size validation, and explicit configuration errors. Other sets receive their own rule file when they become supported because Play Booster collation varies by set.

## Milestone 7 — Asynchronous set data

**Status: Planned**

Add a small data layer with loading, success, empty, and error states. Normalize external Scryfall data before it reaches UI components.

## Milestone 8 — Custom data-loading hook

**Status: Planned**

Extract set-loading behavior only after the concrete component logic is large enough to justify reuse.

## Milestone 9 — Pack-session state

**Status: Planned**

Evaluate `useReducer` for pack generation, reveal, reset, and error transitions. Keep it only if those transitions become clearer.

## Milestone 10 — Backend boundary

**Status: Planned**

Recreate only the Scryfall communication, normalization, and caching capabilities the React application actually needs.

## Milestone 11 — Verify and showcase

**Status: Planned**

Test collation invariants and important interactions, then document state ownership, data normalization, intentional shortcuts, and lessons learned.
