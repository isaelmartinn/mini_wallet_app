# Agent Instructions

Mini Wallet App is a React Native 0.76 app written in TypeScript. It is migrating to hexagonal architecture with DDD.

## Source of truth

- Architecture: `docs/adr/0001-hexagonal-ddd-architecture.md` and `.specs/hexagonal-ddd/architecture-reference.md`. If they disagree with a rule, follow the ADR and flag the difference.
- Migration status: the phase plans in `.specs/hexagonal-ddd/`.
- Project rules: `.devin/rules/*.md`. They are always on. Read the relevant file before changing code in its area.

## Specs

- `.specs/` contains task specs to implement, not reference documentation. Implement a spec with the `implement-spec` skill.
- Do not use a spec as a source for API or architecture. The code and `docs/adr/` are the references.
- When a spec is completed, update its `Status:` line.

## Commands

- Lint: `yarn lint`
- Tests: `yarn test`
- BDD scenarios: `yarn test:bdd`
- Format check: `yarn format:check`
- Type check: `npx tsc --noEmit`
- Commit message check for a range: `yarn commitlint --from origin/main --to HEAD`

## Before finishing

When source or rules change, invoke the `verify` skill. Changes that only touch `.specs/` or `docs/` do not require `verify`. Report every check result. Do not say the task is done if a check fails.

## Conventions

- Use the `@contexts/`, `@shared/` and `@core/` aliases. Do not use relative imports that go up more than one directory. A relative import may go up one level only to reach a sibling module folder (`../Sibling/Sibling`).
- New code goes under `src/contexts/`, `src/shared/` or `src/core/`. Do not add code to the legacy folders (`src/features/`, `src/store/`, `src/api/`, `src/services/`).
- Do not use `any`.
- Use Yarn. Pin exact versions in `package.json`. Keep `yarn.lock` in sync with `package.json` in the same change.
- Do not add a dependency without asking first.
- Do not commit or push unless the user asks.
