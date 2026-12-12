# Integration Tests

Status: Approved on 2026-12-12. Implementation not started. No test files are changed yet.

Goal: prove that a screen or a flow works with the real wiring of the app: DI container, providers, use cases, repositories, stores and navigation. Only the device boundary is replaced: native modules, network-like mock APIs, and time.

## References

- `.devin/rules/testing.md` (integration rule: real DI container, mocked native modules or APIs, next to the screen)
- `.specs/testing/unit-tests.md` (unit level, which runs before this one)
- `src/core/di/container.ts` and `src/core/di/providers/` (composition root)
- `src/core/navigation/` (RootNavigator, AppStack, AuthStack)
- `jest.setup.js` (AsyncStorage mock)

## Scope

**Real, not replaced:**
- Screens, components, hooks and Zustand stores.
- Use cases, repositories, gateways and the DI providers, reached through `src/core/di/container.ts`.
- React Navigation, for flows that cross screens.

**Replaced at the device boundary:**
- `NativeModules.ContactsModule` and the device settings opener. Same pattern as `ContactPicker.integration.test.tsx`.
- AsyncStorage, already mocked by `jest.setup.js`.
- `transactionsApi`: the 2-second delay uses fake timers, and `Math.random` is spied so each test forces one outcome.
- `walletApi` and `authMock`: they respond from fixed data. Replace only when a test needs a failure.

**Out of scope:** visual layout, real network, real devices and real permission dialogs. Those belong to E2E.

## Location and naming

- `X.integration.test.tsx` next to the screen or component that is the entry point of the flow. This is the existing pattern (`ContactPicker.integration.test.tsx`).
- A flow owned by one context lives next to its first screen, for example the login flow next to `LoginScreen`.
- A flow that crosses contexts has no single owner, for example send money (wallet and transactions). It lives under `src/core/flows/`, one folder per flow, following the module folder rule (`src/core/flows/SendMoneyFlow/SendMoneyFlow.integration.test.tsx`).
- No `__tests__` folders.

## Flows to cover

These follow the requirements of the challenge (`.specs/mini_wallet_app_req.txt`).

1. **Login.** Valid email or phone reaches Home. Invalid input shows a message and does not navigate. Logout returns to Login.
2. **Session restore.** A stored session opens the app on Home. No session opens Login.
3. **Home data.** Loading state, success with balance and movements, empty state, and error state with retry.
4. **Send money, success.** Amount, then recipient, then summary, then result. The balance shown on Home is reduced after the transaction.
5. **Validation rules.** Zero or negative amount is rejected. An amount above the balance shows the insufficient-balance message. A missing recipient blocks the summary.
6. **Permission denied.** Denied contacts permission shows the manual fallback, and the flow reaches the summary with a manual recipient.
7. **Confirmation outcomes.** Each outcome forced through `Math.random`: success, insufficient funds, network error with retry, timeout, unknown. Each shows its message on the result screen.
8. **Inactivity timeout.** Inactivity during the flow goes to the timeout screen, and then back to Home.

## Acceptance criteria

- Every flow above has at least one integration test that runs through the real DI container.
- No integration test sets `setTimeout` to real time. Fake timers are used for the 2-second delay.
- No test depends on the random outcome. Each test forces its outcome.
- A failing outcome test fails only for its own flow, not because of a shared mock left between tests.
- The root cause of the timeout in `ContactPicker.integration.test.tsx` under `--coverage` is found and fixed. Raising the timeout to hide it is not accepted (`testing.md`: do not weaken tests).
- `yarn lint`, `yarn test`, `yarn format:check` and `npx tsc --noEmit` pass.

## Risks

- **Navigation in tests.** Rendering `RootNavigator` needs the React Navigation and gesture handler mocks. The setup cost is unknown until the first flow is written.
- **Timing.** The 2-second transaction delay and the inactivity timer make tests slow and fragile without fake timers.
- **Shared state.** Zustand stores and the DI singletons persist between tests. Each test must reset them.
- **Random outcome in production code.** `transactionsApi` calls `Math.random` directly. Forcing the outcome through a spy is a workaround, not a design. An injectable random source would remove it, and that change belongs to the unit spec.

## Decisions (approved on 2026-12-12)

1. **Helper location.** The render helper that wires the real DI container and navigation lives in `src/core/testing/`, one module folder (for example `src/core/testing/renderWithDI/renderWithDI.tsx`). It is not in `src/shared/`, because `shared` cannot depend on `core`.
2. **Navigation depth.** Full stack for the flows that cross screens: login and logout (flow 1), send money with success (flow 4), and permission denied (flow 6). A single screen with a stubbed `navigation` prop for flows 3, 5 and 7.
3. **Location of cross-screen flows.** Flows owned by one context live next to their first screen. Flows that cross contexts live under `src/core/flows/`.

## Plan

1. Write the navigation and DI helper in `src/core/testing/`.
2. Write the flows in the order of the list. Each flow is one commit.
3. Fix the timeout in `ContactPicker.integration.test.tsx`.
4. Run `yarn lint`, `yarn test`, `yarn format:check` and `npx tsc --noEmit`, then invoke the `verify` skill.
