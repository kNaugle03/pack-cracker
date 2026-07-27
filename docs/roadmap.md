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

**Status: Planned**

Add controlled set and product inputs, practicing parent-to-child values, child-to-parent callbacks, and derived values.

## Milestone 5 — Typed pack engine

**Status: Planned**

Create a small framework-independent pack engine under `src/lib/pack` using pure functions, a supplied random source, and focused Vitest coverage.

## Milestone 6 — Booster slots

**Status: Planned**

Model one real booster recipe with discriminated unions, weighted slots, pack-size invariants, duplicate rules, and explicit failure behavior.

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
