<!-- Usage: Tells coding agents how to work safely and consistently in this repository. -->

# Pack Cracker agent instructions

## Project boundaries

- Treat `react-app/` as the standalone React rebuild.
- Treat the root Astro application as a product and API/cache reference; do not directly convert its implementation into React.
- Do not delete, move, or reorganize the Astro implementation unless the user explicitly requests it.
- Follow the current milestone in `docs/roadmap.md` and avoid introducing concepts assigned to later milestones.

## Implementation style

- Keep changes small enough to explain and review as learning steps.
- Prefer explicit TypeScript types and straightforward React data flow.
- Add abstractions only when a current requirement needs them.
- Keep future pack-generation logic independent of React.
- Use semantic HTML and meaningful image alternative text.

## Verification

- Run the relevant lint, type-check, and build commands when their configuration is available.
- Report checks that could not be run and explain why.
- Preserve unrelated working-tree changes.
