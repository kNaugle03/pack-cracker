<!-- Usage: Tracks the ordered learning milestones and prevents later features from entering the project too early. -->

# Roadmap

The roadmap follows the milestones in the React rebuild plan. Complete each milestone with the relevant lint and production-build checks before expanding the architecture for the next one. Completed milestones remain as learning history even when a later product decision supersedes their UI behavior.

## Foundation — Safe React baseline

**Status: Complete**

Establish and verify the standalone Vite, React, and TypeScript application in `react-app/` without replacing the Astro reference implementation.

## Milestone 1 — React entry path

**Status: Complete**

Understand the browser-to-React render path, remove the Vite demonstration UI, and build the static Pack Cracker shell.

Render path: `index.html → #root → main.tsx → createRoot → App → rendered DOM`.

## Milestone 2 — Typed static component tree

**Status: Complete**

Compose `Header`, `PackControls`, `PackGrid`, and `PackCard`; define the minimal `Card` type; and render typed fixture cards and an empty state through one-way data flow. This original grid was a completed learning checkpoint and is superseded by the Milestone 9 sequential workspace.

## Milestone 3 — Local interaction

**Status: Complete**

Make cards individually revealable, compare local card state with lifted revealed-card IDs, and add Reveal All to make the state-ownership trade-off visible. This exercise remains complete, but arbitrary revealed-card IDs and Reveal All are not part of the revised product experience.

## Milestone 4 — Controlled pack settings

**Status: Complete**

Add controlled set and product inputs, practicing parent-to-child values, child-to-parent callbacks, and derived values. `App` owns both selections, clears the product when the set changes, and derives the configuration message without extra state.

## Milestone 5 — Typed pack engine

**Status: Complete**

Create a small framework-independent pack engine under `src/lib/pack` using pure functions, a supplied random source, and focused Vitest coverage. The initial `generatePack` operation selects unique values without mutating its input; real booster rules remain the next milestone.

## Milestone 6 — Set-specific booster collation

**Status: Complete (refined)**

Research official booster-product rules and model one real set recipe without treating product families as interchangeable. Foundations has a set-code Play Booster JSON rule with pool and weighted slots, a declared duplicate policy, pack-size validation, and explicit configuration errors. Its six dedicated common slots enforce the published four-of-five color guarantee, and its ten common dual lands are land-slot only. The recipe types now distinguish Draft, Set, Play, and Collector Boosters; further products still require their own set-specific rules.

## Milestone 7 — Asynchronous set data

**Status: Complete**

Load a normalized local Foundations snapshot with idle, loading, success, empty, and error states. The snapshot includes eligible FDN printings and the Foundations Special Guest dependency without exposing raw Scryfall response shapes to UI components.

## Milestone 8 — Custom data-loading hook

**Status: Complete**

Keep the concrete loading lifecycle in `useSetCards`, including aborting superseded requests. Recipe-driven pack generation remains framework-independent and uses supplied randomness for deterministic tests.

## Milestone 9 — Sequential pack-opening session

**Status: In progress (reopened)**

The original reducer-driven 14-card generation and 4/5/5 grid were completed under superseded requirements. Rework the session around one active card, a derived Opened Cards collection, and recipe-defined reveal order.

The completed milestone must provide a full-screen `Opened Cards / Active Pack / Controls` workspace, sequential card and button interactions, dynamic `Reveal Card`, `Next Card`, and `Finish Pack` actions, locked configuration during an active opening, responsive right-side controls, keyboard focus behavior, and an explicit completed-pack state. No Reveal All action remains.

## Milestone 10 — Session pack history

**Status: Planned after Milestone 9**

The reducer and `sessionStorage` persistence foundation are present, but they must be adapted to the sequential session. Add a pack to history only after its final card is opened, then expose completed packs through a spoiler-safe shelf or drawer and a read-only preview. Historical previews must not replace the active pack.

## Milestone 11 — Motion and visual feedback

**Status: Planned**

Add the active-card flip, stack movement, appropriate hover feedback, the dedicated rare-or-mythic sunburst, and reduced-motion alternatives without causing layout shifts. Opened thumbnails remain static.

## Milestone 12 — Backend boundary and verification

**Status: Planned**

Recreate only the Scryfall communication, normalization, and caching capabilities the React application needs. Test important interactions, document state ownership and intentional collation shortcuts, and prepare the data boundary for later Drupal-backed user configuration.

## Future product backlog

Confirmed directions: Drupal-backed history and preferences, additional set-specific recipes, additional booster products, and a multi-TCG boundary only when a second game is actively implemented.

Potential ideas: enlarged inspection of opened thumbnails, seeded packs, shareable openings, odds and slot explanations, reveal-order preferences, animation settings, and history filtering once persistence makes those useful.
