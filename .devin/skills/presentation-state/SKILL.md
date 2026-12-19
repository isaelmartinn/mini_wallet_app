---
name: presentation-state
description: Create or change Zustand stores and hooks in the presentation layer. Use it to connect screens to use cases and to expose loading, error, success and empty states. Not for components (screen-component), use cases (use-case) or the provider (di-wiring).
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

Create or change a store or a hook. Follow `.devin/rules/presentation-state.md` and `.devin/rules/testing.md`. Read only the reference for the module type you create.

## 1. Pick the reference

| Module | Reference |
| --- | --- |
| Zustand store | `references/store.md` |
| Hook | `references/hook.md` |

## Key rules

- Stores are UI state adapters. They hold no business rules. One store per context or domain.
- The store factory receives its use cases through one options object. The instance is created in the provider, not in the store file.
- Actions have descriptive names. Do not expose raw `set`. An action calls a use case and stores the result.
- Hooks return state and callbacks, not use case objects. A data hook exposes `loading`, `error`, `success` and `empty`.
- Components subscribe to the smallest slice of state they need. Never read another context's store.
- `persist` only for the session, through the AsyncStorage adapter.

## Verify and report

- Invoke the `tdd` skill for each behavior: failing test first, with mocked use cases or ports.
- Run `yarn test:unit`, `yarn lint`, `yarn typecheck` and `yarn arch:check`.
- Report the files, the tests and each check result. Do not commit. Invoke the `verify` skill before saying the work is complete.
