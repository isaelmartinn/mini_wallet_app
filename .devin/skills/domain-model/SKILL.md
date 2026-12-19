---
name: domain-model
description: Create or change domain building blocks in a bounded context: value objects, entities, domain errors and domain services. Use it for business rules and validation. Not for use cases (use-case), adapters (infrastructure-adapter) or UI (screen-component).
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
    - Exec(yarn test:unit)
    - Exec(yarn test:bdd)
    - Exec(yarn lint)
    - Exec(yarn typecheck)
    - Exec(yarn arch:check)
    - Exec(yarn format:check)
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

Create or change domain code. Follow `.devin/rules/ddd-modeling.md` and `.devin/rules/error-handling.md`. Read only the reference for the module type you create.

## 1. Pick the reference

| Module | Reference |
| --- | --- |
| Value object (validated, immutable, compared by value) | `references/value-object.md` |
| Entity (identity, state changes) | `references/entity.md` |
| Domain error | `references/domain-error.md` |
| Domain service (rule across several objects) | `references/domain-service.md` |

## Key rules

- The domain imports only shared domain. No React, React Native, Zustand, persistence or API code.
- Expected failures return `Result<T>`. Domain code does not throw.
- Simple checks live in value objects, invariants of one entity in the entity, and rules across objects in a domain service.
- Money is an integer number of cents in `Money`. No floats.
- Names follow the domain language: wallet, transaction, recipient.

## Verify and report

- Invoke the `tdd` skill for each rule: failing test first, next to the module. For business rules visible through the domain, use the `bdd-feature` skill.
- Run `yarn test:unit`, `yarn test:bdd`, `yarn lint`, `yarn typecheck` and `yarn arch:check`.
- Report the files, the tests and each check result. Do not commit. Invoke the `verify` skill before saying the work is complete.
