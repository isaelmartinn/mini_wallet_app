# Phase 7 — Folder and Barrel Structure

Status: Completed. Deviations: the composition root (`src/core/di/providers/*`) imports module files of the contexts instead of their roots, to avoid import cycles through `container.ts`. The stores' instances are created in their providers. Lint, tests (471), format and type checks pass.

Goal: every module lives in a folder named after it, each context exposes one public `index.ts` at its root, and stores are created by the composition root.

## References

- `.specs/hexagonal-ddd/architecture-reference.md`
- `docs/adr/0001-hexagonal-ddd-architecture.md`
- `docs/adr/0002-use-case-input-and-output-contract.md` (the context root `index.ts` is the published boundary)
- `.devin/rules/code-style.md` (sections "Folder layout" and "Imports")
- `.devin/rules/presentation-state.md` (store instances)
- `phase-6-technical-debt.md`, sections 3.4 and 3.6. This phase resolves both.

## Scope

- `src/` and the rules `code-style.md`, `presentation-state.md`, and `AGENTS.md` (import line).
- Out of scope: `.specs/` changes that are not part of this phase, `docs/`, `android/`, `ios/`, and root files.
- No behavior change. No new dependencies.

## Final design

1. **Module folders.** A module (component, hook, screen, use case, entity, value object, error, repository port, DTO, store, provider, message set, adapter) lives in `<ModuleName>/<ModuleName>.ts(x)`, with its test and `.styles.ts` next to it.
2. **No `index.ts`** inside module folders, category folders (`use-cases/`, `entities/`, `errors/`, `repositories/`, `store/`, `providers/`, ...), or layer folders of a context.
3. **Barrels.** Eight `index.ts` files remain:
   - `src/contexts/<ctx>/index.ts` for `authentication`, `contacts`, `transactions` and `wallet`. Each is the context's public API: named exports only, for what other contexts or `core/navigation` use.
   - `src/shared/domain/index.ts`, `src/shared/presentation/index.ts`, `src/shared/infrastructure/index.ts`.
   - `src/core/navigation/index.ts`.
   The layers inside each context (`domain/`, `application/`, `infrastructure/`, `presentation/`) and `src/core/di/` have no barrel.
4. **Loose files** (exceptions to rule 1): `src/App.tsx`, `src/contexts/transactions/presentation/{constants,types}.ts`, `src/shared/presentation/navigation/types.ts`, `src/shared/presentation/types/images.d.ts`, `src/core/di/container.ts`, `src/shared/presentation/theme/Theme.ts`.
5. **Imports.**
   - Same module folder: `./File`. Child folder: `./Child/Child`. Sibling folder: `../Sibling/Sibling` (one level only).
   - Same context, any other module: alias to the module file, for example `@contexts/wallet/domain/entities/Wallet/Wallet`.
   - Another context: its root only, for example `@contexts/wallet`. Enforced by `no-restricted-imports` in `.eslintrc.js`.
   - `core/navigation`: context roots only.
   - `core/di` (composition root): may import module files of any context.
   - Shared and core: `@shared/domain`, `@shared/presentation`, `@shared/infrastructure`, `@core/navigation`, `@core/di/container`.
   - A cross-module import that would close a cycle through a barrel uses the module file alias.
   - Never `../../` or deeper.
6. **Stores.** A store module exports only its factory (`createAuthStore`, `createTransactionFlowStore`, `createWalletStore`) and never imports `core/`. The instance is created in its provider:
   - `useAuthStore` in `src/core/di/providers/AuthProvider/AuthProvider.ts`.
   - `useTransactionFlowStore` in `src/core/di/providers/TransactionsProvider/TransactionsProvider.ts`.
   - `useWalletStore` and `walletUseCases` in `src/core/di/providers/WalletProvider/WalletProvider.ts`.

   Hooks and screens import the instance from the provider module.
7. **Dependency direction.** Providers depend on use cases, adapters and store factories. They never depend on presentation barrels, so no provider chain returns to `container.ts`. `TransactionsProvider` imports `walletUseCases` from its sibling `WalletProvider`.

## Barrel inventory (final)

- `src/contexts/authentication/index.ts`: GetCurrentUserUseCase, LoginScreen, useAuthSession, useCurrentUser.
- `src/contexts/contacts/index.ts`: ContactPicker, type ContactDto.
- `src/contexts/transactions/index.ts`: useTransactionFlowReset, AmountScreen, RecipientScreen, SummaryScreen, ResultScreen, TimeoutScreen.
- `src/contexts/wallet/index.ts`: GetBalanceUseCase, RecordDebitUseCase, HomeScreen, useLoadWalletData, useWalletBalance, useWalletReset.
- `src/shared/domain/index.ts`, `src/shared/presentation/index.ts`, `src/shared/infrastructure/index.ts`: one export per module of the root.
- `src/core/navigation/index.ts`: RootNavigator, AppStack, AuthStack, CustomDrawerContent.

Total: 8 barrels.

## Files moved (74 modules, 37 test files)

Each module moved into a folder with its name, and its test moved with it, using `git mv`. Modules already in their own folder did not move.

- Authentication: `application/use-cases` (GetCurrentUserUseCase, LoginUseCase, LogoutUseCase), `domain/{entities,errors,repositories,value-objects}`, `infrastructure/{api,persistence,repositories}`, `presentation/{messages,store}`.
- Contacts: `application/{dto,use-cases}`, `domain/{entities,errors,repositories,value-objects}`, `infrastructure/repositories`, `presentation/messages`.
- Transactions: `application/use-cases`, `domain/{entities,errors,repositories,services,value-objects}`, `infrastructure/{api,gateways,repositories}`, `presentation/{messages,store}`.
- Wallet: `application/use-cases`, `domain/{entities,errors,repositories}`, `infrastructure/{api,repositories}`, `presentation/store`.
- Core and shared: `core/di/providers` (AuthProvider, ContactsProvider, TransactionsProvider, WalletProvider), `shared/domain/{errors,result,value-objects}`, `shared/infrastructure/mock`.

Exceptions: `shared/domain/result/Result.ts` moved to `result/Result/Result.ts`.

## Steps performed

1. Updated `code-style.md`, `AGENTS.md` and `presentation-state.md`.
2. Moved modules and tests with `git mv`.
3. Deleted the old barrels, created the shared and presentation barrels.
4. Rewrote imports with a TypeScript-based resolver: each import points to its defining file, then to the rule above.
5. Context public APIs: named exports, generated from the actual cross-context usages.
6. Removed the layer barrels inside contexts and the root `src/core/di/index.ts`.
7. Added `no-restricted-imports` overrides in `.eslintrc.js`.
8. Moved the wallet store instance and `walletUseCases` to `WalletProvider`. Moved the auth and transactions store instances to their providers, for consistency.
9. Replaced `jest.mock` paths in the affected tests.
10. Removed the two barrel tests (`authentication/index.test.ts`, `contacts/index.test.ts`) and the cross-context `User` import in `walletStore.test.ts`.

## Acceptance criteria

- `fd -t f '^index\.ts$' src` returns exactly the 8 barrels in the inventory above (4 context roots, 3 shared roots, `core/navigation`). Run it to confirm.
- Every file under `src/` is in a folder with its module's name, except the 7 exceptions. Check with:
  ```
  fd -t f . src | grep -v '/index' | while read f; do b=$(basename "$f"); m="${b%%.*}"; [ "$(basename "$(dirname "$f")")" != "$m" ] && echo "$f"; done
  ```
  Only the exceptions may be printed.
- No import contains `../../` or deeper.
- No file imports the barrel of its own context or layer.
- No file under `src/contexts/` imports an internal file of another context. `no-restricted-imports` enforces this.
- The store modules (`walletStore.ts`, `authStore.ts`, `transactionFlowStore.ts`) do not import `core/`.
- `yarn lint`, `yarn test`, `yarn format:check` and `npx tsc --noEmit` pass.

## Verification

- `npx tsc --noEmit`: PASS.
- `yarn lint`: PASS.
- `yarn format:check`: PASS.
- `yarn test`: PASS, 71 suites and 471 tests. The baseline was 73 suites and 473 tests. The 2 missing tests are the removed barrel tests.
- Manual (optional, does not block): start the app once in the simulator to confirm that Metro resolves every import. No behavior change is expected.

## Deviations

- The composition root imports module files, not context roots, to avoid cycles. This is allowed only in `core/di`.
- Store instances are created in the providers, not in the presentation store modules. The store modules export factories only.
- `useLogout` moved from `authentication` to `core/navigation/useLogout`. It coordinates the wallet and transactions resets, so `authentication` no longer depends on other contexts. This removed the import cycle `wallet → HomeScreen → authentication → useLogout → wallet`.
- `container.ts` and the loose files listed above keep their current location.
