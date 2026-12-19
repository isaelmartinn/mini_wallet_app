# Agent Instructions

Mini Wallet App is a React Native 0.89 app written in TypeScript. It is migrating to hexagonal architecture with DDD.

## Source of truth

- Architecture: `docs/adr/0001-hexagonal-ddd-architecture.md` and `.specs/hexagonal-ddd/architecture-reference.md`. If they disagree with a rule, follow the ADR and flag the difference.
- Migration status: the phase plans in `.specs/hexagonal-ddd/`.
- Project rules: `.devin/rules/*.md`. They are always on. Read the relevant file before changing code in its area.

## Specs

- `.specs/` contains task specs to implement, not reference documentation. Implement a spec with the `implement-spec` skill.
- Do not use a spec as a source for API or architecture. The code and `docs/adr/` are the references.
- When a spec is completed, update its `Status:` line.

## Skills

Skills live in `.devin/skills/`. Invoke the matching skill before doing the work. Skills with a `references/` folder read only the reference for the module type or layer they touch.

- `tdd`: any change in behavior. Write the failing test first, then the smallest change that passes it.
- `domain-model`: value objects, entities, domain errors and domain services.
- `use-case`: use cases and their ports.
- `infrastructure-adapter`: adapters that implement the ports.
- `presentation-state`: Zustand stores and hooks.
- `screen-component`: components and screens.
- `di-wiring`: providers and new bounded contexts.
- `bdd-feature`: Gherkin scenarios and step definitions for business rules.
- `add-dependency`: add a package. Asks the user before installing.
- `docs-sync`: update `README.md`, `DECISIONS.md`, `AI_USAGE.md` and `AGENTS.md` after a change.
- `create-spec` and `implement-spec`: write a spec in `.specs/` and implement an approved one.
- `branch`, `commit` and `pr`: Git workflow.
- `verify`: checks and code review before saying the work is done.

## Commands

- Lint: `yarn lint`
- Tests: `yarn test`
- Unit tests: `yarn test:unit`
- Integration tests: `yarn test:integration`
- BDD scenarios: `yarn test:bdd`
- Format check: `yarn format:check`
- Type check: `yarn typecheck`
- Architecture rules (dependency-cruiser, `.dependency-cruiser.cjs`): `yarn arch:check`
- Commit message check for a range: `yarn commitlint --from origin/main --to HEAD`
- E2E (Maestro, local only, not run by `yarn test`, and not run in CI). The `pr` skill runs it before a pull request is opened, when the diff touches `src/`, `android/`, `ios/`, `e2e/`, `package.json` or `yarn.lock`. To run it by hand, install the Maestro CLI with `curl -fsSL https://get.maestro.mobile.dev | bash` (Java 17+ required), install a debug build on a simulator or emulator, keep Metro running, then run `yarn e2e:android` or `yarn e2e:ios`. Bundle ids: Android `com.miniwalletapp`, iOS `org.reactjs.native.example.MiniWalletApp`. Use `maestro test --device <id> ...` when more than one device is running. Before the run, seed the contact: Android with `./e2e/scripts/seed-contacts.sh android`, iOS with `./e2e/scripts/seed-contacts.sh ios <udid>`. The iOS seed shuts the simulator down, edits its AddressBook database and boots it again.

## CI

- `.github/workflows/ci.yml` runs on pull requests and on pushes to `main`. Its `quality` job runs lint, format check, typecheck, architecture rules and commit messages (pull requests only). Its `workflows` job runs actionlint. Its `test` job runs unit, integration and BDD tests, and uploads coverage.
- `.github/dependabot.yml` keeps the pinned action SHAs up to date.
- E2E does not run in CI. See the E2E command above.

## Before finishing

When source or rules change, invoke the `verify` skill. `verify` always runs the `code-reviewer` subagent automatically, and fixes its SUGGESTION items without asking. Changes that only touch `.specs/` or `docs/` do not require `verify`. Report every check result. Do not say the task is done if a check fails.

## Conventions

- Use the `@contexts/`, `@shared/` and `@core/` aliases. Do not use relative imports that go up more than one directory. A relative import may go up one level only to reach a sibling module folder (`../Sibling/Sibling`).
- New code goes under `src/contexts/`, `src/shared/` or `src/core/`. Do not add code to the legacy folders (`src/features/`, `src/store/`, `src/api/`, `src/services/`).
- Do not use `any`.
- Use Yarn. Pin exact versions in `package.json`. Keep `yarn.lock` in sync with `package.json` in the same change.
- Do not add a dependency without asking first.
- Do not commit or push unless the user asks.
