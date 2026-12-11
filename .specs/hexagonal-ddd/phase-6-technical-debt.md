# Phase 6 — Technical Debt

Status: Completed. Deviations: `HomeScreen` is imported from its wallet sub-barrel and `walletStore` imports the `GetCurrentUserUseCase` type from `@contexts/authentication/application`, to avoid import cycles; the rules paragraph in ADR 0001 was edited in place without a status note; the flaky test (1.1) and the old-API specs (5.2) were dropped from the plan, and section 5 was renamed and renumbered; historical specs were marked in place. Lint, tests, format and type checks pass. The manual device checks were confirmed by the user.

Goal: close the remaining risks and inconsistencies in the hexagonal/DDD migration, in priority order.

## References

- `architecture-reference.md`
- `phase-5-final-cleanup.md`
- `docs/adr/0001-hexagonal-ddd-architecture.md`
- `docs/adr/0002-use-case-input-and-output-contract.md`
- `.devin/rules/ddd-modeling.md`, `testing.md`, `error-handling.md`

## Preconditions

- Phase 5 is complete.

## 1. Risk

### 1.1 Manual checks from earlier phases

- Phase 0: the app builds and runs as before.
- Phase 2: invalid identifier message, session persistence and logout.
- Phase 4: full transaction flow, timeout, and error retry or return home.
- Done when: each check is confirmed on a device and recorded in its phase file.

## 2. Domain model

### 2.1 `Money` has no currency (decision)

- Location: `src/contexts/wallet/domain/value-objects/Money.ts`
- Problem: `ddd-modeling.md` requires `Money` to hold the currency and the value. The currency (MXN) is hardcoded in the presentation formatter instead.
- Action: add the currency to `Money` and reject operations between different currencies in the domain. Decide the default currency.
- Impact: wallet entity, mock API mapping and repository.

### 2.2 Two money value objects (decision)

- Location: `Money` in wallet and `Amount` in transactions.
- Problem: both model the same concept, and both repeat the cents-to-pesos conversion. `SummaryScreen` converts `Amount` to pesos by hand.
- Action: choose one value object for money, then replace `Amount` with it.

### 2.3 Currency formatting input (decision)

- Location: `src/shared/presentation/currency/currency.ts`
- Problem: formatters receive a plain number in pesos, so the type does not tell pesos from cents.
- Action: after 2.1 and 2.2, decide whether to add `formatMoney(money)` in presentation.

## 3. Boundaries and contracts

### 3.1 Contacts barrel exposes the whole context

- Location: `src/contexts/contacts/index.ts`
- Rule: ADR 0002 requires narrowing the barrel in the change that introduces the first consumer outside contacts.
- Action: none yet. Check this when the first external consumer appears.

### 3.2 `useContacts` signature and state (decision)

- Location: `src/contexts/contacts/presentation/hooks/useContacts/useContacts.ts`
- Problem: the hook takes four positional parameters. The inline settings error state lives in `ContactPicker` instead of the hook.
- Action: change the hook to take an options object. Decide whether the settings error state moves into the hook.

### 3.3 Authentication barrel is asymmetric (decision)

- Location: `src/contexts/authentication/index.ts`
- Problem: it publishes `useAuthSession` and `useLogout`, but not `useLogin` or `useCurrentUser`.
- Action: decide which hooks form the published surface, and export the rest or document why they are internal.

### 3.4 Navigation imports and typing

- Location: `src/core/navigation/AppStack/AppStack.tsx`
- Problem: screens are imported from sub-barrels (`@contexts/wallet/presentation/screens`, `@contexts/transactions/presentation/screens`) instead of the context barrels. The drawer navigator is untyped (`createDrawerNavigator()`).
- Action: export screens from the context barrels and add a `RootDrawerParamList` to `src/shared/presentation/navigation`.

### 3.5 Infrastructure throws

- Location: `src/contexts/wallet/infrastructure/api/walletApi.ts`
- Problem: `Money.fromCents(...).getOrThrow()` throws inside the adapter. `WalletApiRepository` catches it, so the behavior is safe, but the adapter does not follow the error contract.
- Action: have the adapter return a failure result instead of throwing.

### 3.6 Circular import in the contacts domain

- Location: `src/contexts/contacts/domain/repositories/IContactsRepository.ts`, lines 2–5.
- Problem: the port imports `Contact` and `ContactsPermissionStatus` from the context barrel (`@contexts/contacts/domain`), which re-exports the port. This creates a cycle: `domain/index.ts` → `repositories/index.ts` → `IContactsRepository.ts` → `domain/index.ts`. The imports are type-only, so there is no runtime effect, but the port does not follow the barrel rule inside its own context.
- Action: import the types from `@contexts/contacts/domain/entities` and `@contexts/contacts/domain/value-objects`.
- Done when: the import graph of `src/contexts/contacts/domain` has no cycle.

## 4. Code quality

### 4.1 Double logging in the device settings adapter

- Location: `src/contexts/contacts/infrastructure/repositories/LinkingDeviceSettingsRepository.ts`, lines 39 and 45
- Problem: on the fallback path the error is logged twice. `error-handling.md` requires one log at the adapter boundary.
- Action: log once, with context.

### 4.2 Redundant retry on Android

- Location: same file, `catch` block.
- Problem: on Android, the primary call is already `Linking.openSettings()`, so the catch repeats the same call after it failed.
- Action: skip the retry on Android and keep the fallback for iOS. Verify the behavior on a device.

### 4.3 iOS `app-settings:` scheme

- Location: `ios/` `Info.plist`
- Problem: `Linking.canOpenURL('app-settings:')` may need `LSApplicationQueriesSchemes`. Without it, the first branch is not taken and the fallback runs.
- Action: verify the value in `Info.plist`. Add it only if the first branch is intended.

### 4.4 Weak assertions in `Input.test.tsx`

- Location: `src/shared/presentation/components/Input/Input.test.tsx`
- Problem: the "no error" test queries a text that is never rendered, so it passes trivially. The "without handler" test only asserts that nothing throws.
- Action: assert the absence of the error node through a `testID`, and assert that pressing the icon without a handler calls nothing.

## 5. Docs and task specs

### 5.1 README describes the old structure

- Location: `README.md`, line 25 and lines 144–147, plus the test count near line 107.
- Problem: it describes a feature-based architecture and a `features/` tree that no longer exist. The test count is stale.
- Action: rewrite the architecture section for `contexts`, `shared` and `core`. Remove the hard-coded test count.

### 5.2 Historical specs (decision)

- `01_setup_and_architecture.md`, `02_authentication_and_session.md`, `03_wallet_core_balance_and_history.md`, `04_transaction_flow_and_validations.md`, `05_native_contacts_module.md`, `transaction-timeout-feature.md`, `refactoring_component_extraction.md`, `eslint-issues.md`, `current-state-analysis.md`.
- Action: decide between marking them as historical in place or moving them to an archive folder.

### 5.3 Migration-era rule text

- Location: `.devin/rules/hexagonal-architecture.md`, "Migration" section.
- Problem: it describes shims and legacy removal as work in progress.
- Action: replace it with the post-migration rule: no shims, no legacy folders.

### 5.4 ADR and history

- Location: `docs/adr/0001-hexagonal-ddd-architecture.md` cites `.ai/rules.md` and `DECISIONS.md`. `AI_USAGE.md` is historical and also cites `.ai/rules.md`.
- Action: add a status note to ADR 0001 instead of editing its body. Leave `AI_USAGE.md` as a historical record.

## 6. Assets

### 6.1 Unused image

- Location: `src/assets/app_logo.png`
- Problem: no file under `src` imports it.
- Action: decide whether to use it in the app or remove it.

## Suggested order

1. Section 1.1.
2. Docs and task specs, sections 5.1 to 5.3.
3. Code quality, sections 4.1 to 4.4.
4. Domain model, sections 2.1 and 2.2, after the decision.
5. Boundaries, section 3, after the decisions.

## Out of scope

- Real backend or persistence beyond the mock APIs.
- New product features.
