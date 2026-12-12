---
description: Testing rules for business logic, hooks, stores, adapters, components and integration flows
trigger: always_on
---

# Testing

- Every business rule has unit tests next to its module: value objects, entities, domain services and use cases. Cover valid and invalid input.
- Business rules visible through use cases also have Gherkin scenarios: a `Name.feature` file next to the module, with step definitions in `Name.spec.ts`. Run them with `yarn test:bdd`. They complement the unit tests and do not replace them.
- Hooks and stores are tested with mocked use cases or ports. Hooks that expose UI state cover the loading, error, success and empty states.
- Adapters are tested with mocked native modules or APIs. Their tests assert that every failure maps to `Result.fail` with a typed error.
- Components are tested for the states they render and the callbacks they trigger.
- Critical flows have integration tests that use the real DI container with mocked native modules or APIs, next to the screen or component they exercise.
- Mock ports, stores and native modules, never the module under test.
- Assert behavior, not implementation details. Do not test private methods directly.
- When changing behavior and the test infrastructure exists, write the failing test first.
- Do not create `__tests__` folders.
- Do not delete or weaken tests to get a passing run.
- Coverage is reported with `yarn test --coverage`. There is no numeric minimum. The code reviewer checks that new business logic has tests.
