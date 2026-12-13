# Login only for test users and removal of the default user

Status: Completed. Deviations: `src/core/testing/seedAuthSession/seedAuthSession.ts` also moved to `version: 1` so the test helper seeds the current session format. The "no version" case from step 5 is tested as `version: 0`, because zustand 5.0.2 only runs `migrate` when the stored version is a number.

Goal: only the mock test users in `MOCK_USERS` can log in. Any other email or phone is rejected with a visible error. The default ("Usuario Demo") user, its balance fallback and the session it leaves behind are removed.

## References

- `.devin/rules/error-handling.md` (expected failures return `Result.fail` with a typed `DomainError`, never a throw)
- `.devin/rules/hexagonal-architecture.md` (ports, adapters and layer direction)
- `.devin/rules/testing.md` (failing test first, adapters map every failure to `Result.fail`)
- `.devin/rules/security.md` (no bypass of auth checks, even in mock adapters)
- `docs/adr/0001-hexagonal-ddd-architecture.md`
- `src/shared/infrastructure/mock/mockUsers/mockUsers.ts` (the test users and `DEFAULT_BALANCE_IN_CENTS`)
- `src/contexts/authentication/infrastructure/repositories/AuthApiRepository/AuthApiRepository.ts` (`createDemoUser` is the default user)
- `src/contexts/authentication/presentation/store/authStore/authStore.ts` (persisted session, `persist` version)
- `src/contexts/wallet/infrastructure/api/walletApi/walletApi.ts` (balance fallback for unknown `userId`)

## Current behavior

- `AuthApiRepository.login` returns a test user when the email or phone matches `MOCK_USERS`. Otherwise it returns `createDemoUser(...)`, a user named "Usuario Demo" with `DEFAULT_BALANCE_IN_CENTS`. This is the behavior to remove.
- `walletApi.getWalletData` returns `DEFAULT_BALANCE_IN_CENTS` when the `userId` is not a test user.
- `authStore` persists `user` and `isAuthenticated` with no `version`. A session saved by the default user stays valid after an app update.

## Scope

**In scope:**
- Reject unknown identifiers at login with a typed domain error and the message "Credenciales inválidas".
- Remove the default user (`createDemoUser`) and the default balance from auth and wallet.
- Discard sessions saved before this change.
- Tests for each step.

**Out of scope:**
- Real authentication, passwords or tokens. The spec keeps the mock model.
- Changing the test users in `MOCK_USERS`.
- The login screen layout and placeholder.
- Adding BDD feature files. The BDD tooling is still `Proposed` (`.specs/testing/bdd-cucumber-integration.md`).
- E2E flows. They already log in with `juan@example.com`, which is a test user.

## Target behavior

- Login succeeds only for an email or phone that matches a test user (case-insensitive email, phone ignoring spaces, as today).
- Any other valid identifier shows "Credenciales inválidas" under the input and keeps the user on Login.
- Invalid format errors (`El formato del email no es válido`, `Este campo es requerido`) do not change.
- A wallet request for a user that is not a test user returns a failed wallet response. It does not return a default balance.
- A session saved before this change is discarded on startup. The user sees Login.

## Plan

### 1) Domain: typed error for unknown identifiers

- `src/contexts/authentication/domain/errors/InvalidCredentialsError/InvalidCredentialsError.ts` (create, domain): extends `DomainError`, `name` is `InvalidCredentialsError`, default message `Credenciales inválidas`. Same shape as `AuthConnectionError`.
- `src/contexts/authentication/domain/errors/InvalidCredentialsError/InvalidCredentialsError.test.ts` (create): default message, name, and `instanceof DomainError`.

### 2) Infrastructure: reject unknown identifiers

- `src/contexts/authentication/infrastructure/repositories/AuthApiRepository/AuthApiRepository.ts` (modify, infrastructure):
  - Delete `createDemoUser`, its `DEFAULT_BALANCE_IN_CENTS` import and the `Date.now()` id.
  - When no test user matches, return `Result.fail(new InvalidCredentialsError())`.
  - Keep the delay, the try/catch and the `AuthConnectionError` mapping.
- `src/contexts/authentication/infrastructure/repositories/AuthApiRepository/AuthApiRepository.test.ts` (modify):
  - Replace the two "returns a demo user" tests with: an unknown email and an unknown phone each return `InvalidCredentialsError`, with the message `Credenciales inválidas`.
  - Keep the test users tests, the delay test and the failure mapping test.
  - Add: the unknown identifier waits for the mock delay before failing.

### 3) Shared mock: remove the default balance

- `src/shared/infrastructure/mock/mockUsers/mockUsers.ts` (modify, shared): delete `DEFAULT_BALANCE_IN_CENTS`. Keep `MOCK_USERS` and `MockUser`.

### 4) Wallet: no default balance for unknown users

- `src/contexts/wallet/infrastructure/api/walletApi/walletApi.ts` (modify, infrastructure, mock adapter): when `userId` does not match a test user, return `{ success: false, balanceInCents: 0, transactions: [], error: 'Error al cargar los datos de la wallet. Intenta de nuevo.' }`. Remove the `DEFAULT_BALANCE_IN_CENTS` import. The failure path already maps to `WalletDataUnavailableError` in `WalletApiRepository`, so no change there.
- `src/contexts/wallet/infrastructure/api/walletApi/walletApi.test.ts` (create): a known `userId` returns that user's balance, an unknown or missing `userId` returns `success: false`. Mock the network delay and `Math.random` so the success path is deterministic. Do not mock the module under test.

### 5) Presentation: discard sessions saved before this change

- `src/contexts/authentication/presentation/store/authStore/authStore.ts` (modify, presentation): add `version: 1` to the `persist` options and a `migrate` function that returns `{ user: null, isAuthenticated: false }`. Sessions stored without a version (or with an older one) are discarded. Confirm the behavior of zustand 5.0.2 `persist` for a version mismatch with a quick test before relying on it.
- `src/contexts/authentication/presentation/store/authStore/authStore.test.ts` (modify):
  - Update `restores the session from storage on startup` to store `version: 1`.
  - Add: a session stored with no version or `version: 0` (the old default user session) is not restored. `isAuthenticated` is false and `user` is null.
  - Add: the login error is `Credenciales inválidas` when the repository returns `InvalidCredentialsError`.

### 6) Integration: the login flow

- `src/core/flows/LoginFlow/LoginFlow.integration.test.tsx` (modify): add a case where `nuevo@example.com` shows "Credenciales inválidas" and keeps the Login screen. Assert that "Enviar dinero" is not shown. Keep the existing valid login cases.

### 7) Clean up references

- Search `src/` for `Usuario Demo`, `createDemoUser` and `DEFAULT_BALANCE_IN_CENTS`. Expected result: no matches.
- `src/contexts/authentication/index.ts` and the wallet context root need no change.

## Verification

- `yarn lint`
- `yarn test`
- `yarn typecheck`
- `yarn format:check`

Manual checks:
- [ ] Login with `juan@example.com` opens Home with "Hola, Juan Pérez".
- [ ] Login with `nuevo@example.com` shows "Credenciales inválidas" and stays on Login.
- [ ] Login with `+523300000000` shows "Credenciales inválidas" and stays on Login.
- [ ] With a build that has a default-user session stored, the app opens on Login after the update.

## Acceptance criteria

- [ ] Each of the three test users logs in by email and by phone. (Automated tests only cover `juan@example.com` and his phone.)
- [x] An unknown valid email or phone fails with `InvalidCredentialsError` and the message "Credenciales inválidas".
- [x] The string `Usuario Demo` and `createDemoUser` are gone from `src/`.
- [x] `DEFAULT_BALANCE_IN_CENTS` is gone from `src/`.
- [x] A wallet request for a non-test user returns a failed response.
- [x] A session persisted with a version other than `1` is not restored.
- [x] Format validation messages are unchanged.
- [x] `yarn lint`, `yarn test`, `yarn typecheck` and `yarn format:check` pass.

## Risks

- **Existing sessions of the default user are logged out once.** This is the intended result of the chosen option. Users must log in again with a test user.
- **Another code path could depend on the default balance.** The grep found only `walletApi.ts` and `AuthApiRepository.ts` for `DEFAULT_BALANCE_IN_CENTS`. Re-run the grep after the change.
- **The `persist` version mismatch behavior depends on zustand 5.0.2.** Step 5 includes a test that proves it.
- **Unknown-user wallet failure uses the generic retry message.** It is only reachable with a session that should no longer exist, so the generic message is acceptable.

## Open questions

None. The error message, the handling of saved sessions and the wallet fallback were chosen with the user.
