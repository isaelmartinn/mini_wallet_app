---
name: di-wiring
description: Create or change the composition root: providers in src/core/di and the registration of a new bounded context. Use it when a context needs its adapters, use cases and store wired together. Not for the modules themselves (domain-model, use-case, infrastructure-adapter, presentation-state).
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
    - Exec(yarn test:integration)
    - Exec(yarn test:unit)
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

Create or change the composition root. Follow `.devin/rules/hexagonal-architecture.md`. Read only the reference for the change you make.

## 1. Pick the reference

| Change | Reference |
| --- | --- |
| Provider for a context | `references/provider.md` |
| New bounded context | `references/bounded-context.md` |

## Key rules

- The provider is the only place that knows the concrete classes. Order: adapters, then services, then use cases with their ports, then the export object.
- Presentation imports stores and use cases from the provider module. It never imports adapters.
- Dependency injection is manual. Do not add a DI library.
- A new context is registered in `src/core/di/container.ts`, and its name is added to the `no-restricted-imports` groups in `.eslintrc.js`.
- Debug-only controls come from `src/core/debug`, never from a context.

## Verify and report

- Invoke the `tdd` skill when the wiring changes behavior. Providers have no unit test. The integration tests in `src/core/flows/` and the screen integration tests cover the real wiring.
- Run `yarn test:integration`, `yarn test:unit`, `yarn lint`, `yarn typecheck` and `yarn arch:check`.
- Report the files, the tests and each check result. Do not commit. Invoke the `verify` skill before saying the work is complete.
