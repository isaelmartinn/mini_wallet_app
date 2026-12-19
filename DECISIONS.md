# Design Decisions

This document explains how the Mini Wallet App is structured, where the business rules live, which edge cases I considered, and what I would change with more time. The architecture decision is recorded in `docs/adr/0001-hexagonal-ddd-architecture.md`, and the use case contract in `docs/adr/0002-use-case-input-and-output-contract.md`.

## 1. Project structure

**Hexagonal architecture with DDD, split by bounded context.** The app has four contexts: `authentication`, `contacts`, `wallet` and `transactions`. Each one lives in `src/contexts/<context>/` and has four layers:

- `domain/`: entities, value objects, domain services, domain errors and repository ports. No React, React Native, Zustand or library imports.
- `application/`: use cases. They sequence domain objects and call ports.
- `infrastructure/`: adapters that implement the ports (mock APIs, the native contacts module, AsyncStorage, device settings).
- `presentation/`: screens, components, hooks and Zustand stores. They hold UI state only.

I chose this structure for three reasons:

- **Testable rules.** Business rules can be tested with plain Jest and no rendering. Most of the validation logic has unit tests that do not touch React Native.
- **Replaceable adapters.** The backend is simulated, and the contacts module is native. Both sit behind ports, so a real API or a different native implementation replaces one adapter and no use case or screen changes.
- **Clear boundaries.** Each context has its own vocabulary (contact, wallet, transaction, identifier). A context reads another one only through its use cases or its `index.ts`. The wallet context does not read the auth store. The composition root passes the current user id into the transaction flow.

**Shared and composition code.** `src/shared/` holds `Result`, `DomainError`, `Money` and the design system. `src/core/` holds the composition root (`src/core/di/`), navigation, and the integration flows.

**Manual dependency injection.** Each context has a provider in `src/core/di/providers/` that builds its adapters and use cases. `container.ts` exposes them. I did not add a DI library. The wiring is small and explicit, and the cost is that a wiring mistake shows up at runtime, not at compile time.

**Trade-off.** For an app this size, the layering adds files. A simple feature needs a value object or entity, a port, a use case, an adapter, a provider and a hook. I accepted that cost because the challenge asks for maintainability at scale, and the layers make each change local.

## 2. Separation of UI and business logic

Each rule lives in the layer that owns its scope:

| Rule                                               | Where it lives                                                                |
| -------------------------------------------------- | ----------------------------------------------------------------------------- |
| Amount must be positive                            | `Money.isPositive()` and `TransactionValidationService.validateAmount`        |
| Amount cannot exceed the balance                   | `TransactionValidationService.validateAmount`, called from `SetAmountUseCase` |
| Amount cannot exceed the $12,000 transfer limit    | `TransactionValidationService.validateAmount` (`AmountLimitExceededError`)    |
| Money is integer cents, currency must match        | `Money` value object (`fromCents`, `subtract`, `exceeds`)                     |
| Recipient is required                              | `ProcessTransactionUseCase` (`RecipientRequiredError`)                        |
| Recipient name has at least 3 characters           | `RecipientName` value object                                                  |
| Account or phone has 10 digits                     | `AccountOrPhone` value object                                                 |
| Login identifier is a valid email or a `+52` phone | `Identifier`, `Email` and `PhoneNumber` value objects                         |
| Debit cannot leave a negative balance              | `Wallet.debit()` returns `InsufficientBalanceError`                           |
| Duplicate transaction IDs are ignored              | `Wallet.addTransaction()`                                                     |

The flow for typing an amount is a good example of the separation:

1. `AmountScreen` updates local input state and calls a hook or store action. It does not validate anything itself.
2. The store action calls `SetAmountUseCase`.
3. The use case creates `Money` from the input, reads the balance through a port (`IWalletGateway`), and calls the domain service.
4. The result is a `Result<Money>`. The store saves the amount in the draft on success.
5. The screen maps the error to a message with `toAmountErrorMessage` and shows it inline.

**Presentation holds state, not rules.** The Zustand stores (`walletStore`, `authStore`, `transactionFlowStore`) are UI state adapters. They call use cases and store the results. They do not contain validation or business logic. Components render state and wire callbacks. Hooks expose `loading`, `error`, `success` and `empty` states.

**Errors are values.** Use cases return `Result<T>` for expected failures. They do not throw. Adapters catch native and network errors and map them to typed domain errors. Each context has a messages module for user-facing text. The contacts adapter, for example, turns a native failure into `ContactsReadError`, and the UI shows the manual-entry fallback.

## 3. Key technical decisions

- **Zustand over Redux and Context.** It has little boilerplate, supports selectors, and each store is a factory that receives its use cases. The app has three stores and needs little more than `persist`.
- **Session persistence.** Only the user and the `isAuthenticated` flag are persisted, using the `persist` middleware on an AsyncStorage adapter. Loading and error state are not persisted. Logout clears the session and resets the wallet and transaction state.
- **Separate wallet loads.** The balance and the movements load independently, each with its own loading and error flags and its own retry. A failure in one does not blank the other. Concurrent loads are guarded in the store.
- **Money as integer cents.** `Money` stores integer cents and a currency. Amounts come in as decimal text and are parsed into cents without floats. Conversions to pesos happen only when formatting for display. The value object rejects non-integer cents and cents outside the safe integer range.
- **Transfer limit of $12,000.** Each transfer is capped at $12,000 MXN (1,200,000 cents). The rule lives in `TransactionValidationService`, not in the UI, so every path that validates an amount enforces it. The check runs before the balance check, and the screen shows the limit message in the same inline error as the other amount errors. The limit flow in the E2E suite logs in as María, whose balance is $20,000, so the limit is the only reason the transfer is blocked.
- **Mock outcomes.** The challenge asks for random confirmations. The transactions mock returns success, insufficient funds, network error, timeout or unknown error with fixed probabilities. A debug-only control (`ForcedOutcomeControl`, enabled only in `__DEV__`) can force any outcome. This makes each error path reproducible in tests and in the Maestro flows.
- **Contacts as a native module behind a port.** The contacts module is written in Objective-C (iOS) and Kotlin (Android), as the challenge asks. The app reads it through `IContactsRepository` and `NativeContactsRepository`, so tests mock the port and the UI never calls the native module. I used the `NativeModules` bridge because it is the smallest surface that meets the requirement. TurboModules or Nitro would give typed specs and would be the next step.
- **Inactivity timeout.** After 60 seconds without interaction in the send-money flow, the app goes to a timeout screen. Typing in the amount screen resets the timer. The timer lives in a hook, and the screen only decides where to navigate.
- **Typed navigation.** `RootDrawerParamList` maps `MainStack` to `NavigatorScreenParams<AppStackParamList>`, so TypeScript checks the routes of the drawer and of the stack. Screens are imported from the context barrels (`@contexts/wallet`, `@contexts/transactions`, `@contexts/authentication`). `HomeScreen` is typed as a composite of the stack and the drawer, because it lives in the stack and opens the drawer.

## 4. Edge cases considered

### Amount input

- Zero, negative, empty and non-numeric input are rejected.
- Input is limited to two decimals. Leading zeros are removed.
- Validation against the balance is skipped while the balance is loading or after it failed. The continue button is disabled in both cases.
- An amount above the balance shows an inline error and disables continue.
- An amount above $12,000 shows "El monto máximo por transacción es $12,000.00" and disables continue. The limit is checked before the balance, so an amount above both limits shows the transfer-limit message.

### Recipient

- The name needs at least 3 characters after trimming.
- The account or phone needs 10 digits after non-digit characters are removed.
- Both fields are validated together, so the user sees all field errors at once.

### Login

- Input that starts with a digit or `+52` is treated as a phone number and must be `+52` followed by 10 digits. Everything else is treated as an email.
- A well-formed email or phone that is not in the mock list gets the generic "Credenciales inválidas" message. Wrong formats get field-specific messages.

### Contacts and permissions

- Permission denied: the flow shows a link to the device settings and keeps manual entry available. The flow never breaks.
- Native module unavailable: the adapter returns `ContactsUnavailableError`, and the UI shows the fallback.
- Native read failure: the adapter returns `ContactsReadError`. The adapter also treats a permission request that throws as "denied", so the app degrades instead of crashing.

### Transaction results

- Insufficient funds, network error, timeout and unknown error each have their own message and a retry or return-home path.
- The result is cleared when a new transaction starts, so an old error does not show on a new attempt.

### Wallet data

- Loading shows skeletons. Empty history shows an empty state. A failed load shows an error with retry.
- Pull-to-refresh does not start a second load while one is running.

### Session

- The session survives an app restart. A version change in the persisted state discards the session instead of trying to migrate it.
- No tokens or passwords are stored. The persisted data is the mock user only.
- Logs use error names and identifiers, not names, phone numbers or session data.

### Domain rules

- Money arithmetic rejects operations between different currencies.
- Amounts outside the safe integer range are rejected by `Money`, so a very large typed amount cannot turn into wrong cents. The transfer limit rejects them earlier in practice.
- A debit that would leave a negative balance returns `InsufficientBalanceError` from the domain, even if the UI check was skipped.

## 5. What I would do differently with more time

- **Atomic transfers.** I would model a transfer as one command to the backend, with an idempotency key, instead of a send call followed by a separate debit record. That keeps the ledger consistent and makes retries safe. This is the most important change for a real money flow.
- **A real fee model.** The fee is always zero today. A domain service would calculate it from the amount and the transfer type.
- **Real auth.** Tokens would live in the Keychain or Keystore, not AsyncStorage, with refresh and expiry handling.
- **Typed native spec.** I would move the contacts module to a TurboModule or Nitro spec, with native unit tests.
- **Scale.** Paginate the transaction history, cache balances with an explicit freshness policy, and send errors to a monitoring service without personal data.
- **Test coverage beyond unit tests.** More Gherkin scenarios for the business rules (today there is one feature file), and E2E flows in CI on a seeded simulator.
