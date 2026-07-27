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

## Deferred boundaries

- Pure pack generation will eventually live under `src/lib/pack`.
- Asynchronous data access will receive its own boundary when remote loading is introduced.
- A TypeScript backend will be added only when remote data access and caching justify it.
