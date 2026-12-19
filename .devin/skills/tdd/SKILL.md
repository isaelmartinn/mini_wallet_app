---
name: tdd
description: Test-driven development for behavior changes. Write a failing test first, see it fail for the expected reason, then make the smallest change that passes it. Use for new business rules, bug fixes and changes in hooks, stores, use cases, adapters or components.
allowed-tools:
  - read
  - grep
  - glob
  - exec
  - edit
  - write
permissions:
  allow:
    - Exec(yarn test:unit)
    - Exec(yarn test:integration)
    - Exec(yarn test:bdd)
    - Exec(yarn test)
    - Exec(git status)
    - Exec(git diff)
    - Exec(git log)
  deny:
    - Exec(git commit)
    - Exec(git push)
    - Exec(git reset)
    - Exec(git checkout)
    - Exec(yarn add)
    - Exec(yarn remove)
triggers:
  - user
  - model
---

Apply test-driven development to every change in behavior. Behavior means a business rule, a validation, a state transition, a bug fix or a user-visible outcome. Pure styling or configuration changes do not need a new test, but the existing tests must still pass.

## Cycle

1. **Red.** Write the test before the code. Put it next to the module it tests (`Name/Name.test.ts(x)`). Use the test level from `.devin/rules/testing.md`: unit for value objects, entities, services, use cases, hooks, stores and adapters; integration for screens and cross-context flows; Gherkin for business rules visible through use cases.
2. **See it fail.** Run only the new test (`yarn test:unit <path>` or the matching script). It must fail for the reason you expect: the rule is missing, the wrong value is returned, or the state is wrong. A test that fails with a syntax error, a missing import or a wrong mock does not count. Fix the test until the failure is the behavior gap.
3. **Green.** Make the smallest change that makes the test pass. Do not add behavior the test does not ask for.
4. **Refactor.** Clean up with the test green. Run the affected tests again after each change.

Repeat the cycle for each rule or edge case. Cover valid and invalid input.

## Bug fixes

1. Write a test that reproduces the bug and fails for the reported reason.
2. Fix the root cause, not the symptom. Confirm the fix with the test and the nearby tests.

## Rules

- Mock ports, stores and native modules. Never mock the module under test.
- Assert behavior and outputs, not private methods or call order, unless the call is the behavior (for example a port must not be called when validation fails).
- Do not weaken, skip or delete an existing test to get a green run.
- If an honest test is impractical (for example, a visual detail that only a device shows), do not write a weak test. Say so, name the check that covers it instead (manual check or E2E), and continue.
- Do not create `__tests__` folders.

## Report

For each change, report the failing test name, the reason it failed before the change, and the command that passes it now.
