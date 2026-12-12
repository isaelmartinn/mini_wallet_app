# Testing Plan

Goal: the project has four test levels. Each level has one spec in this folder.

| Level | Tool | Spec | Status |
| --- | --- | --- | --- |
| Unit | Jest | `unit-tests.md` | Completed |
| BDD | Cucumber | `bdd-cucumber-integration.md` | Proposed |
| Integration | Jest and React Native Testing Library | `integration-tests.md` | Proposed. Not implemented |
| E2E | Maestro | `e2e-tests.md` | Proposed. Not implemented |

Work in this order: unit first, then integration, BDD and E2E. BDD adds feature tests on top of unit tests. It does not replace them.

## Location

| Level | Location |
| --- | --- |
| Unit | Next to the module it tests |
| BDD | Feature and step files next to the module. Journeys next to the orchestrating use case |
| Integration | Next to the first screen for flows owned by one context. Under `src/core/flows/` for flows that cross contexts |
| E2E | `e2e/` at the repository root |

## One behavior, one level

- Business rules: BDD and unit tests. BDD describes the rule, and the unit test covers its edge cases. This layering is intended.
- Screen wiring: integration.
- Behavior that only exists on the device: E2E.

A behavior is not repeated at another level. Integration does not re-test rules that BDD or unit tests already cover, and E2E does not re-test flows that integration already covers.
