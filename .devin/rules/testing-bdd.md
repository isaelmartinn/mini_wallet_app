---
description: Testing strategy using BDD with Gherkin feature files run by Cucumber, plus Jest unit tests
trigger: always_on
---

# Testing (BDD with Gherkin and Cucumber)

## Test levels
- **Acceptance (BDD):** behavior written as Gherkin `.feature` files and executed with Cucumber. Describes what the user or a business rule expects. Covers use cases and critical user flows.
- **Unit (Jest):** domain objects, value objects, use cases, adapters and hooks. Covers edge cases and implementation details that feature files should not describe.
- Both levels run in `yarn test`. Acceptance tests must pass before a change is considered done.

## Gherkin feature files
- Write the feature before the implementation when adding or changing behavior.
- One feature per business capability. Location: `features/<context>/<capability>.feature`, for example `features/wallet/send-money.feature`.
- Use the ubiquitous language from `ddd-modeling.md` in the scenarios.
- Each scenario follows Given / When / Then and tests one behavior.
- Keep steps declarative. Describe what happens, not how the UI is clicked.
  - Good: `When the user sends 20.00 to "Ana"`
  - Bad: `When the user taps the button at position 3 and types 2 then 0`
- Use `Scenario Outline` with `Examples` for rule variations (valid, zero, negative, insufficient balance).
- Tag scenarios by layer or status when useful, for example `@domain`, `@application`, `@wip`.

## Step definitions
- Location: `features/steps/<context>.steps.ts`. Keep step files small and grouped by context.
- Steps call use cases or the composition root. They do not reach into adapters or stores directly.
- Use test doubles (in-memory repositories) for ports. Do not call real native modules or network in acceptance tests.
- Reuse steps across features. Do not duplicate step text with different implementations.

## Unit tests (Jest)
- Name files `Name.test.ts` or `Name.test.tsx` next to the module.
- Test domain and application code without React, React Native or mocks of the framework.
- Mock only ports and stores. Do not mock the module under test.
- Assert behavior and returned `Result` values, not internal calls.
- Minimum coverage: validations, value objects, use cases, hooks and stores.

## Setup status
- Cucumber and Gherkin are the chosen BDD stack, but they are not yet installed in `package.json`.
- Add them with exact versions (no `^` or `~`) following `dependencies.md`. Do not add a version published less than 7 days ago.
- Until the runner is configured, write feature files and step definitions and report that acceptance tests are not yet executed.
