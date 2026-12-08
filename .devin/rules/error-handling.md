---
description: Result-based error handling contract across domain, application, infrastructure and presentation
trigger: always_on
---

# Error Handling

## Result contract
- Use cases return a `Result<T>` from `@shared/domain/result`. They do not throw for expected failures.
- Use `Result.ok(value)` and `Result.fail(error)`. Check with `isOk` and `isFail` before reading `value` or `error`.
- The error is a typed domain or application error that extends `DomainError` from `@shared/domain/errors`.
- Domain and application code must not throw. Throwing is reserved for programmer errors that should crash in development.

## Boundaries
- Infrastructure adapters may throw internally (native modules, network, storage). They must catch and map every failure to `Result.fail(...)` with a typed error before returning to the application layer.
- Never let a raw native or library error reach presentation.
- Log the original error once at the adapter boundary for debugging. Do not log tokens, personal data or secrets.

## Presentation
- Hooks call use cases and map `Result` to UI state: `loading`, `error`, `success` or `empty`.
- Show a visible, user-friendly message for every error state. Messages are centralized, not written inline in many components.
- Provide a fallback path when a capability is unavailable (for example manual entry when contacts permission is denied). The app must not crash.

## Validation errors
- Value objects return `ValidationError` (from `@shared/domain/errors`) for invalid input.
- Validate in the domain, then display the error in the UI. Do not rely only on UI validation.
