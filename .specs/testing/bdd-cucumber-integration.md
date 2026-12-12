# BDD with Gherkin and Cucumber

Status: Completed. Deviations: `@types/node` is 24.19.4 (24.19.5 was under 7 days old), `tsconfig.json` `types` adds `node`, `test` runs Jest and then Cucumber through `posttest` so `yarn test --coverage` still works, and the pilot covers only `TransactionValidationService` (confirmation outcomes move to a later spec).

Goal: write business rules as Gherkin feature files next to the module they test, and run them with Cucumber in `yarn test`, next to the existing Jest unit tests. Migrate coverage per bounded context, then add cross-context journeys.

## References

- `.devin/rules/testing.md`, `.devin/rules/code-style.md` (module folders), `.devin/rules/ddd-modeling.md`, `.devin/rules/dependencies.md`, `.devin/rules/verification.md`
- `docs/adr/0001-hexagonal-ddd-architecture.md` (use cases receive ports through their constructor)
- `.specs/hexagonal-ddd/phase-7-folder-and-barrel-structure.md` (context barrels, module folders)
- `.specs/mini_wallet_app_req.txt` (business rules and outcomes of the challenge)

## Context

- **Cucumber was tried before.** Commit `e11defa` added rule `testing-bdd.md`, which defined `features/<context>/<capability>.feature` and `features/steps/<context>.steps.ts`. Commit `effb3c7` (2026-12-08) removed it with the message "Cucumber was removed from the project". The commit does not say why. The reason, given by the user on 2026-12-12, is that other changes were prioritized. `package.json` never had Cucumber. Phase 1 status says "Cucumber was tried and removed".
- **Domain and application do not depend on React Native.** No file under `domain/` or `application/` imports React, React Native, Zustand or infrastructure. Cucumber can run them in plain Node.
- **Screens do not belong in Cucumber.** `cucumber-js` runs outside the Jest React Native preset, so native module mocks and `react-native/jest/setup` are not loaded. Screens stay in React Native Testing Library.
- **The composition root cannot be used by steps.** `src/core/di/container.ts` imports the providers, which import infrastructure adapters and React Native modules. Steps build use cases with in-memory fakes, as ADR 0001 intends (ports are passed through the constructor).
- **Context barrels do not export use cases of transactions.** `src/contexts/transactions/index.ts` exports screens and hooks only. Steps import the use case module files of their own context.
- **Cross-context imports are restricted.** `no-restricted-imports` in `.eslintrc.js` allows a context to import another context only through its root. A step file inside a context cannot import another context's internal files.
- **Jest runs `.spec.ts` by default.** Jest's default `testMatch` includes `**/?(*.)+(spec|test).[jt]s?(x)`. A `.spec.ts` file with no `describe` or `it` fails the run.
- **Node version.** `.nvmrc` and `engines.node` pin `20.19.4`. Node 20 is EOL (nodejs.org release table, status EOL, last updated 2026-03-24). The current `@cucumber/cucumber` (13.x) requires Node `22 || 24 || >=26`. The last release that supports Node 20 is 12.9.0 (published 2026-05-15).
- **Random outcomes.** `src/contexts/transactions/infrastructure/api/transactionsApi/transactionsApi.ts` uses `Math.random()` to pick the confirmation outcome (line 36). Scenarios must inject the outcome through a port, never through `Math.random()`.
- **Current test baseline.** Jest 29.7, `@testing-library/react-native` 12.8.1, 471 tests. `yarn test` runs `jest` only.

## Test levels

| Level | Tool | What it proves | Where | Status |
| --- | --- | --- | --- | --- |
| Unit | Jest | Value objects, entities, errors, use cases, hooks, components, adapters | `X.test.ts(x)` next to the module | Exists (471 tests) |
| BDD acceptance | Cucumber and tsx | Business rules through use cases, in plain Node | `X.feature` and `X.spec.ts` next to the module | This spec |
| Integration | Jest and React Native Testing Library | A screen wired to the real DI container, with mocked native modules | `X.integration.test.tsx` | Exists for contacts only |
| E2E | Maestro or Detox | The whole app on a simulator or device: real navigation, UI and native modules | To be decided | Out of scope, needs its own spec |

BDD does not replace unit tests. Unit tests keep covering details and edge cases. BDD covers business rules that a user or product owner can read.

## Tool review

Versions and engines checked on the npm registry on 2026-12-12.

| Tool | Version | Role | Verdict |
| --- | --- | --- | --- |
| `@cucumber/cucumber` | 13.3.0 (Node 22, 24, >=26). 12.9.0 for Node 20 | Official Cucumber runner for Gherkin: hooks, tags, formatters, typed world | **Use.** Runner for all feature files |
| `@cucumber/gherkin`, `@cucumber/tag-expressions` | 43.1.0, 11.2.0 | Parser and tag filter | Already included by `@cucumber/cucumber`. Do not install directly |
| `tsx` | 4.23.15 (Node >=18) | Loads TypeScript for `cucumber-js` and honors `tsconfig.json` `paths`, so `@contexts/*`, `@shared/*` and `@core/*` resolve | **Use.** Transpiler for step files |
| `ts-node` | 10.9.2 | Alternative loader | Not used. Needs an extra package (`tsconfig-paths`) for aliases |
| `@babel/register` | 8.1.5 (Node >=22.18) | Alternative loader that reuses `babel.config.js` aliases | Not used. Loads the React Native babel preset for code that does not need it |
| `jest-cucumber` | 4.5.0 (last published 2024-07-25) | Gherkin inside Jest, works with React Native Testing Library | **Not used.** It is not the official Cucumber, it has not been published for about 2.5 years, and it depends on `@cucumber/gherkin` 28. Fallback if screens must be written in Gherkin later |
| `cucumber-tsflow` | 5.0.16 | TypeScript step decorators | Not used. Extra style layer; `cucumber-js` already accepts typed steps |
| `@types/node` | 26.x is installed only as a transitive dependency | Typings for `node:assert/strict` | Approved as an explicit dev dependency |
| Detox | 20.51.4 | Device E2E, has a Cucumber example | Out of scope. Needs native builds and simulators in CI |
| Maestro | standalone CLI | Device E2E with YAML flows | Out of scope. Not an npm package and has no Cucumber integration |
| `@wdio/cucumber-framework` | 10.2.0 (Node 22.23+ or 24.22+) | Appium with Cucumber | Out of scope. Heavy setup for a 4-context app |

Assertions use `node:assert/strict`, so no assertion library is added.

## Recommended stack

1. `@cucumber/cucumber@13.3.0` as a dev dependency, exact version.
2. `tsx@4.23.15` as a dev dependency, exact version.
3. `@types/node` as a dev dependency, exact version matching the installed major.
4. Node 24 LTS in `.nvmrc` and `engines.node`.

Each dependency needs an explicit yes (`.devin/rules/dependencies.md`). Each one is at least 7 days old at the time of writing.

## Integration design

### Folder layout

Each feature file lives next to the module it tests, in that module's folder. This follows the module folder rule of `.devin/rules/code-style.md`. No `features/` folder is created outside `src/`.

```
src/contexts/transactions/domain/services/TransactionValidationService/
  TransactionValidationService.ts
  TransactionValidationService.feature    # Gherkin scenarios
  TransactionValidationService.spec.ts    # step definitions (see Step file naming)

src/contexts/transactions/domain/entities/TransactionDraft/
  TransactionDraft.ts
  TransactionDraft.feature
  TransactionDraft.spec.ts
```

- One `.feature` per module that owns a business rule. The file has the module's name.
- Modules with no business rule get no feature: repository ports, types, DTOs, barrels, data files.
- A rule that is not visible through the module's behavior can stay as a Jest test (`X.test.ts`) next to the module.
- Do not create a `__tests__` folder. Do not add an `index.ts` inside module folders.

### Step file naming (decided: `X.spec.ts`)

Gherkin is text only. Cucumber runs a line only when a function matches it, so each feature needs a file with step definitions. Decided on 2026-12-12: steps live in `X.spec.ts`, two files per module. Jest runs `*.spec.ts` by default, so `jest.config.js` ignores it with `testPathIgnorePatterns: ['\\.spec\\.ts$']`. `.test.ts` stays the Jest convention and `.spec.ts` becomes the Cucumber step convention. Rejected: `X.steps.ts` (three files per module, no Jest change). `X.steps.ts` and `X.spec.ts` would hold the same code, the step definitions. Only the name differs. The project has one file per module, `X.spec.ts`.

`cucumber.js` loads the steps with `require: ['src/**/*.spec.ts']`. Step text must be unique across all loaded step files. Cucumber treats two matching definitions of the same text as ambiguous.

### Writing rules

- Feature text and Gherkin keywords in English, with the ubiquitous language from `ddd-modeling.md` (contact, wallet, transaction, recipient, identifier, permission). Code is also in English.
- One feature per module. Each scenario checks one behavior.
- Steps are declarative: `When the user sends 20 to "Ana"`, not taps and positions.
- Rule variations use `Scenario Outline` with `Examples` (zero, negative, insufficient balance).
- Tags: `@journey` for cross-context flows, `@wip` for scenarios not yet implemented. The default profile excludes `@wip`.
- Scope of a scenario: business rules visible through use cases. Value object rules that are already covered by Jest (for example, the format of `Email`) stay in Jest unless they are business-visible.

### Steps and fakes

- Steps construct use cases with constructor injection and in-memory fakes that implement the same port interface. TypeScript keeps fakes in sync with ports.
- Steps import module files of their own context. A step file cannot import another context's internal files, so cross-context steps are limited to the other context's root. See Journey location.
- Steps never import `react-native`, `zustand`, screens, providers or `src/core/di/container.ts`.
- Fakes receive scripted outcomes. For the random confirmation outcomes, the scenario sets the outcome explicitly (success, network error, insufficient funds, timeout, unknown). The real mock keeps `Math.random()`.
- Assertions use `node:assert/strict`.
- Do not mock the module under test.
- Fake location: pending. It depends on the journey location. The first fake is `InMemoryWalletGateway` for the transactions pilot.

### Scripts and configuration

- `cucumber.js` at the repo root: `paths: ['src/**/*.feature']`, `require: ['src/**/*.spec.ts']`, `requireModule: ['tsx/cjs']` (to validate in the spike), default profile `tags: 'not @wip'`.
- `package.json`:
  - `"test:bdd": "cucumber-js"`
  - `"test": "jest && cucumber-js"`, so `yarn test` runs both levels, as `testing-bdd.md` required.
  - `format` and `format:check` globs already cover `src/**/*.spec.ts`, since the step files are under `src/`. Confirm during the spike.
- `jest.config.js`: `testPathIgnorePatterns: ['\\.spec\\.ts$']`.
- `tsconfig.json`: no change needed, because the step files are under `src/`.
- `.eslintignore`: add `cucumber.js`, which is not matched by `*.config.js`.
- `.devin/rules/testing.md` and `.devin/rules/code-style.md`: add the BDD convention (feature and step files in the module folder, step file name as decided).
- `AGENTS.md`: add `yarn test:bdd` to the Commands list. Update the Node version if it is written there.
- Node: `.nvmrc` and `engines.node` change to Node 24. Check `README.md` for Node 20 references.

## Test coverage audit (2026-12-12)

49 files under `src/` have no `.test.ts(x)` next to them. The audit excludes `.styles.ts`, `index.ts` and `.d.ts`.

**Needs a unit test (20 files), plus a feature where a business rule exists:**
- Entities: `authentication/domain/entities/User`, `transactions/domain/entities/TransactionDraft`, `transactions/domain/entities/TransactionReceipt`, `wallet/domain/entities/Transaction`.
- Errors: five in `transactions/domain/errors/`, three in `wallet/domain/errors/`, `shared/domain/errors/DomainError` and `shared/domain/errors/ValidationError`.
- Value objects: `transactions/domain/value-objects/AccountOrPhone`, `Recipient`, `RecipientName`.
- Adapter: `transactions/infrastructure/gateways/WalletGateway`.
- Screens: `transactions/presentation/screens/RecipientScreen`, `SummaryScreen`. Components are tested for the states they render and the callbacks they trigger.

**No test (29 files, the 15 below plus the 14 in the next group):**
- Repository ports: the eight files in `*/domain/repositories/`.
- Types and DTOs: `transactions/presentation/types.ts`, `shared/presentation/navigation/types.ts`, `contacts/application/dto/ContactDto`.
- Data and tokens: `shared/infrastructure/mock/mockUsers`, `shared/presentation/theme/Theme.ts`.
- Root and composition: `App.tsx`, `core/di/container.ts`.

**No test, decided on 2026-12-12 (14 files):** the user reviewed these and decided that none needs a test.
- Mock APIs: `authentication/infrastructure/api/authMock`, `transactions/infrastructure/api/transactionsApi`, `wallet/infrastructure/api/walletApi`. They contain delays and random outcomes.
- Messages and constants: `authentication/presentation/messages/authMessages`, `contacts/presentation/messages/contactsMessages`, `transactions/presentation/constants.ts`.
- Providers: `core/di/providers/AuthProvider`, `ContactsProvider`, `TransactionsProvider`, `WalletProvider`.
- Navigators: `core/navigation/AppStack`, `AuthStack`, `RootNavigator`, `CustomDrawerContent`.

## Migration plan (proposed)

### Options analyzed

| Option | Pros | Cons |
| --- | --- | --- |
| **A. One plan per context** (chosen) | Matches the bounded contexts and the phase history (phases 1 to 4 were per context). Vocabulary is local. Each plan can leave tests green. Features sit next to their modules. | The challenge rules cross contexts. "Insufficient balance" needs wallet and transactions. "Send money" needs wallet, transactions and contacts. Cross-context behavior stays untested until the last context unless a separate plan covers it. |
| **B. One plan per user journey** (Login, Home, Send money, Result) | Reads like product documentation. Matches the challenge evaluation. | Crosses contexts from the start. Harder to split, to review and to assign. Feature files do not match the code. |
| **C. One plan per layer** (domain, then application, then UI) | Uniform and fast to start. | No business value until the end. Domain scenarios duplicate Jest unit tests. Screens are not in scope anyway. |
| **D. One plan per business rule** (the four rules of the challenge) | Direct link to the challenge. | Each rule touches several contexts. Rules overlap, so scenarios are repeated. |

**Recommendation: A, with one addition.** Use one plan per context for the rules that each context owns, and one final plan (E) for the cross-context journeys. Per-context plans keep the structure you described, and E covers what A cannot.

Two facts shape the order:

- The architecture migration (phases 0 to 7) is complete. These plans add acceptance coverage to existing code. They do not move code.
- The 471 Jest tests stay. Unit tests keep covering details and edge cases. Only business rules observable through use cases get a scenario, on top of the unit tests.

### Order

0. **Foundation (this spec).** Tooling, Node version, runner, step file convention, one scenario as proof.
1. **Transactions (pilot).** Add `TransactionValidationService.feature` with steps, next to the existing `TransactionValidationService.test.ts`, which stays. Cover the rules of the challenge for the transaction flow: amount greater than zero, amount not above the balance, recipient required, and the confirmation outcomes. Its fake wallet gateway proves the cross-context fake approach.
2. **Wallet.** Balance from wallet state, debit recorded after a successful transaction, empty and error states at use case level.
3. **Contacts.** Permission granted returns contacts, permission denied returns a status that allows manual entry, read errors map to `ContactsReadError`.
4. **Authentication.** Login outcomes and session persistence and restore. Keep it small: the format rules live in value objects and stay in Jest.
5. **Journeys (E).** `@journey` scenarios across contexts: send money end to end, send money with permission denied (manual recipient), each confirmation outcome from start to receipt.

Each context plan is one spec in `.specs/testing/`, for example `transactions-features.md`. Each one is written after this spec is approved and follows the same structure as the phase specs. Each plan must leave `yarn test` green.

### Journey location (decided on 2026-12-12)

A journey crosses contexts, but it has an owner: the use case that orchestrates it. Journeys live next to that use case, for example `transactions/application/use-cases/ProcessTransactionUseCase/`. The use case already coordinates wallet through its gateway, so the journey tests the module that owns the flow. Journeys have no UI, so they do not repeat the integration flows (`integration-tests.md`).

## Steps (Foundation)

1. Confirm the spec.
2. Change Node to 24 in `.nvmrc` and `engines.node`. Run `yarn install`, then `yarn lint`, `yarn test`, `yarn format:check` and `npx tsc --noEmit` on that version. This checks React Native 0.76 on the new Node before Cucumber is added.
3. Add the approved dependencies with `yarn add --dev --exact @cucumber/cucumber@13.3.0 tsx@4.23.15 @types/node@<installed major>`. Keep `yarn.lock` in the same change.
4. Create `cucumber.js` at the repo root.
5. Update `package.json` scripts, `.eslintignore` and `jest.config.js`.
6. Spike: write `TransactionValidationService.feature` with `Scenario: Reject a zero amount` and its step file. Confirm that:
   - `yarn test:bdd` loads TypeScript and resolves `@contexts/*`.
   - `requireModule: ['tsx/cjs']` works. If not, try `--import tsx` (ESM). If neither works, `ts-node` with `tsconfig-paths` needs a new approval.
   - Jest still runs the existing `.test.ts` files and does not run the `.spec.ts` step file.
   - A deliberately failing step makes the run fail. Revert it afterwards.
7. Add the pilot scenarios to `TransactionValidationService`, once the spike passes. The Jest file stays.
8. Update `.devin/rules/testing.md`, `.devin/rules/code-style.md`, `AGENTS.md` and `README.md`.
9. Invoke the `verify` skill.

## Acceptance criteria

- `yarn test:bdd` runs the feature files with Cucumber and passes, including the spike scenario.
- `yarn test` runs Jest and then Cucumber, and both pass.
- Every `.feature` file sits in the folder of the module it tests. No `features/` folder exists outside `src/`.
- No step file imports `react-native`, `zustand`, a screen, a provider or `src/core/di/container.ts`. Check with `grep`.
- Steps and fakes use no `any` and no `Math.random()`.
- No `__tests__` folder and no `index.ts` inside module folders.
- `.nvmrc` and `engines.node` name Node 24.
- `yarn lint`, `yarn test`, `yarn format:check` and `npx tsc --noEmit` pass.
- New dependencies are pinned exactly, and `yarn.lock` is in sync.

## Risks

- **React Native 0.76 on Node 24.** Not tested in this repo yet. Step 2 checks it before any BDD code is added.
- **TypeScript loader with path aliases.** Validated only by the spike. The fallback needs an extra dependency.
- **Jest picking up `*.spec.ts` step files.** Mitigated by `testPathIgnorePatterns`, checked in the spike.
- **Scenarios drifting into unit tests.** Mitigated by the writing rules: business rules through use cases only.
- **Two test levels in one command.** A failing scenario slows `yarn test`. Keep the scenario count per module small.
- **Fakes drifting from real adapters.** Each fake implements the port interface, so TypeScript catches signature drift. Adapter behavior stays covered by the adapter Jest tests.

## Approval

Decisions recorded on 2026-12-12:

| Item | Change | Reason | Alternative | Decision |
| --- | --- | --- | --- | --- |
| `@cucumber/cucumber@13.3.0` | dev dependency, exact | Official Gherkin runner | `jest-cucumber` (not official, stale) | Approved |
| `tsx@4.23.15` | dev dependency, exact | TypeScript loader that honors path aliases | `ts-node` plus `tsconfig-paths` | Approved |
| `@types/node` (exact version) | dev dependency, exact | Explicit typings for `node:assert/strict` | Rely on the transitive copy (not recommended) | Approved |
| Node 24 LTS | `.nvmrc` and `engines.node` | Node 20 is EOL, and Cucumber 13 needs Node 22+ | Node 22 LTS, or Node 20 with `@cucumber/cucumber@12.9.0` (not recommended) | Approved |
| Migration approach | Plan structure | Matches the bounded contexts | B, C, D (see Options analyzed) | Option A plus journeys (E) |
| Relation to unit tests | BDD is added on top of Jest. Unit tests stay | Decided by the user | Replace unit tests with BDD | Approved |
| Feature files in English | Writing rule | Matches code and ubiquitous language | Spanish, with the UI language | Proposed, not confirmed |
| Feature files next to their module | Folder layout | Requested by the user, no `features/` folder outside `src/` | Root `features/` folder | Approved, rejected root folder |
| Step file naming | `X.spec.ts` (two files per module) | Matches the example requested by the user | `X.steps.ts` (three files per module) | Approved |
| Journey location | Next to the orchestrating use case | Owner exists, so co-location applies | `src/core/journeys/` | Approved on 2026-12-12 |
| Tests for the 14 files in the audit | No tests | Decided by the user | Add tests per file | No tests |

Not proposed: `jest-cucumber`, `ts-node`, `@babel/register`, `cucumber-tsflow`, Detox, Maestro, Appium.

## Open questions

1. **Feature language.** English is proposed. Confirm during review.
2. **On-device E2E.** Out of scope here. If the team wants it, it needs its own spec (Maestro, or Detox with Cucumber).
