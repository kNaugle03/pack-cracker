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
