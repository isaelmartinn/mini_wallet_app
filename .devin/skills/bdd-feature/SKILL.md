---
name: bdd-feature
description: Write or change Gherkin scenarios (.feature) and their step definitions (.spec.ts) for a business rule visible through a use case, an entity or a domain service. Reads the reference for the layer where the feature lives, because each layer has different steps and rules.
allowed-tools:
  - read
  - grep
  - glob
  - exec
  - edit
  - write
  - skill
permissions:
  allow:
    - Exec(yarn test:bdd)
    - Exec(yarn test:unit)
    - Exec(yarn lint)
    - Exec(yarn typecheck)
    - Exec(git status)
    - Exec(git diff)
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

Business rules that users or the domain depend on get a `Name.feature` file and step definitions in `Name.spec.ts`, both in the module folder. The steps differ by layer, so read the reference for the layer first.

## 1. Pick the reference

| The feature lives in | Reference |
| --- | --- |
| `domain/entities/<Name>/` | `references/domain-entity.md` |
| `domain/services/<Name>/` | `references/domain-service.md` |
| `application/use-cases/<Name>/` | `references/use-case.md` |

Infrastructure and presentation have no features. Test them with Jest (`infrastructure-adapter` and `screen-component` skills). Contacts has no features because its use cases only delegate to a port.

## 2. Shared rules

- Files sit together: `Name/Name.feature` and `Name/Name.spec.ts`. Do not create a `features/` folder.
- Cucumber loads every `src/**/*.spec.ts` into one step registry (`cucumber.js`). A step text must be unique across the whole repo. Before adding a step, search for its text: `grep -rn "Given(\|When(\|Then(" src --include=*.spec.ts`. Reuse a step when the wording matches.
- Every `Before` hook in every spec runs before every scenario. Reset only the variables the file owns, and do not touch another file's state.
- Gherkin keywords and step text are in English and use the domain language (wallet, transaction, recipient, balance). Test data may use Spanish names (`Juan Pérez`), as the existing features do.
- Parameters use `{int}` and `{string}`. Assertions use `node:assert/strict`.
- Describe behavior, not implementation: say "the transfer is rejected because the balance is insufficient", not "the validation method returns an error".
- One rule per scenario. Use `Scenario Outline` with `Examples` for data variants, and `Background` only for the setup every scenario shares.
- Features are not a second copy of the unit tests. Add a scenario when the rule is visible to the user or to another module, and keep the unit test for edge cases of the code.
- Do not use `@wip` for finished scenarios. `cucumber.js` excludes `@wip`, so a tag hides a scenario from the run.

## 3. Write it test-first

1. Write the `.feature` file with the scenarios.
2. Run `yarn test:bdd`. A missing step prints "undefined" or "pending". That is not a valid red. Write the step with an assertion against the behavior that is still missing, run again, and confirm the failure is the rule, not a missing step. Invoke the `tdd` skill for the cycle.
3. Implement the minimum that makes the scenario pass.
4. Run `yarn test:bdd`, then `yarn test:unit` for the module, `yarn lint` and `yarn typecheck`.

## 4. Report

List the scenarios added or changed, the step texts reused, and the result of each command. Do not commit.
