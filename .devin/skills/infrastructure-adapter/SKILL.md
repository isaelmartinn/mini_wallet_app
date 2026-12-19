---
name: infrastructure-adapter
description: Create or change an infrastructure adapter that implements a domain port (API, native module, AsyncStorage or device settings). Use it when the port needs an external system. Not for the port itself (use-case) or for the provider (di-wiring).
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
    - Exec(yarn test:integration)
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

Create or change an adapter. Follow `.devin/rules/error-handling.md`, `security.md` and `hexagonal-architecture.md`. The points below are the ones that break most often in this layer.

## Key rules

- Implement a port from the domain (`implements I<Name>`). Never import presentation or core.
- Catch every failure from the external system and return `Result.fail` with a typed domain error.
- Map DTOs to domain objects inside the adapter. Never return a DTO.
- Log the error name and identifiers only. No tokens, names, phone numbers or session data.
- Receive the external client through the constructor options, so tests replace it.

## Infrastructure adapter

An adapter implements a domain port using a real or simulated external system: an API, a native module, AsyncStorage or device settings.

### Rules

- Location: `src/contexts/<context>/infrastructure/<kind>/<Name>/<Name>.ts`. `<kind>` is `repositories`, `gateways`, `api`, `native`, `persistence` or the existing folder that fits.
- `implements I<Name>` from the domain. Adapters never import `presentation` or `core`.
- Catch every failure from the external system and return `Result.fail` with a typed domain error. Never let a raw native or library error reach the application layer or the UI.
- Map external DTOs to domain objects inside the adapter (`Money.fromCents`, value object factories). Never return a DTO.
- Log the error name and an identifier only, never tokens, names, phone numbers or session data: `console.warn('[transactions] send failed', errorName(error))`.
- Inject the external client through the constructor options (`{ api }`), so tests replace it.

### Example

`src/contexts/transactions/infrastructure/repositories/TransactionsApiRepository/TransactionsApiRepository.ts`

The repository receives `{ api }`, maps the response to `Result<TransactionReceipt>`, maps every API error type to `TransactionErrorType`, and returns `TransactionFailedError(UNKNOWN)` in its `catch`.

### Tests

`Name.test.ts` next to the adapter. Replace the client with a mock (`api: { sendMoney }`) and assert:

- the call arguments (cents, not decimals)
- the success mapping
- each failure response maps to its typed error
- a response without an expected field maps to the fallback error
- a thrown error maps to the fallback error, and the log contains only the error name

## Verify and report

- Invoke the `tdd` skill for each behavior. For business rules visible through the module, use the `bdd-feature` skill.
- Run `yarn test:unit`, `yarn test:bdd`, `yarn lint`, `yarn typecheck` and `yarn arch:check`.
- Report the files, the tests and each check result. Do not commit. Invoke the `verify` skill before saying the work is complete.
