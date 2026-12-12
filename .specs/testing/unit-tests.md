# Unit Tests

Status: Completed. Deviations: `WalletGateway.test.ts` uses doubles of the published wallet use cases, not the real ones, because ESLint forbids importing wallet internals. `User`, wallet `Transaction` and `TransactionReceipt` are excluded as data-only. Screen tests use the real transaction flow store with port doubles.

Goal: every source file with logic has its own unit test file, and that test checks only the behavior of its file. A file is not covered because another file's test runs its code.

## References

- `.devin/rules/testing.md` (test location, mocks, behavior over implementation)
- `.devin/rules/code-style.md` (module folders)
- `.devin/rules/error-handling.md` (`Result` contract)
- `docs/adr/0001-hexagonal-ddd-architecture.md`

## Rules

1. **Unit.** Each `.ts` or `.tsx` file that contains logic is a unit. Its test is `X.test.ts(x)` next to it, in the same folder (`testing.md`).
2. **Own test.** A file counts as tested only when its own test file exists and asserts its behavior. Coverage that comes from another file's test does not count.
3. **Logic has one owner.** The logic of each file is asserted in its own test. A higher module may fail because of a bug in a lower one, and that is expected. What is not accepted is a lower module with no test of its own, whose logic is only checked through a higher module's test.
4. **Real collaborators by default.** Modules with logic are used for real. Test doubles are used for what the test cannot or should not run for real: external I/O, native modules, ports to infrastructure, time, randomness, and states that the test needs to force. The module under test is never a double.
5. **Behavior, not implementation.** Test names describe the behavior. Do not test private methods (`testing.md`).
6. **Hooks** cover the four UI states: loading, error, success and empty.
7. **No `__tests__` folders.**

The import check below does not prove rule 2. Each existing test needs a manual review: the logic of its file must be asserted in its own test file. A higher module's test that also checks a lower module's rule does not count toward the lower module.

## Scope

**Required (86 files):** entities with logic, errors, value objects, use cases, services, adapters, hooks, stores, components, screens, utilities.

**Excluded (46 files):**
- Styles: 23 `.styles.ts` files. Covered by the components that use them.
- Barrels: 8 `index.ts` files. They only re-export.
- Port interfaces: 8 files in `domain/repositories/`. They have no logic.
- Types and DTOs: 3 files (`ContactDto.ts`, `transactions/presentation/types.ts`, `shared/presentation/navigation/types.ts`).
- Declarations: `shared/presentation/types/images.d.ts`.
- Data-only entities: 3 files (`authentication/domain/entities/User`, `wallet/domain/entities/Transaction`, `transactions/domain/entities/TransactionReceipt`). They have no logic. Decided on 2026-12-12.

**Decision needed (19 files):** resolved in Decisions. `transactionsApi` is tested. The other 18 are excluded.

## Current state

Measured on 2026-12-12 with a script over the file tree.

| Group | Files | With own test | Missing |
| --- | --- | --- | --- |
| Required | 89 | 69 | 20 |
| Excluded | 43 | 0 | 0 (by rule) |
| Decision needed | 19 | 1 | 18 |

Every existing test imports the module that has its name. That check passed for all 69. It does not prove rule 2, which needs the manual review in step 3 of the plan.

### Required files without their own test (20, measured before implementation; User, Transaction and TransactionReceipt were later excluded)

- **Entities (4):** `authentication/domain/entities/User`, `transactions/domain/entities/TransactionDraft`, `transactions/domain/entities/TransactionReceipt`, `wallet/domain/entities/Transaction`.
- **Errors (10):** `transactions/domain/errors/` (InsufficientBalanceError, InvalidAmountError, InvalidRecipientError, RecipientRequiredError, TransactionFailedError), `wallet/domain/errors/` (InsufficientBalanceError, WalletConnectionError, WalletDataUnavailableError), `shared/domain/errors/` (DomainError, ValidationError).
- **Value objects (3):** `transactions/domain/value-objects/` (AccountOrPhone, Recipient, RecipientName).
- **Adapter (1):** `transactions/infrastructure/gateways/WalletGateway`.
- **Screens (2):** `transactions/presentation/screens/` (RecipientScreen, SummaryScreen).

Some of these are already executed by other tests, for example the transactions errors run through `TransactionValidationService.test.ts`. That does not satisfy rule 2. Each needs its own test.

### Decision needed (19 files)

- **Mock APIs and mock data (4):** `authentication/infrastructure/api/authMock`, `transactions/infrastructure/api/transactionsApi` (random outcomes), `wallet/infrastructure/api/walletApi`, `shared/infrastructure/mock/mockUsers`.
- **Messages and constants (3):** `authentication/presentation/messages/authMessages`, `contacts/presentation/messages/contactsMessages`, `transactions/presentation/constants.ts`. `transactionMessages` already has a test.
- **Providers (4):** `core/di/providers/` (Auth, Contacts, Transactions, Wallet). These wire the DI.
- **Navigators (4):** `core/navigation/` (AppStack, AuthStack, RootNavigator, CustomDrawerContent). `CustomDrawerContent` calls logout.
- **Root and tokens (3):** `App.tsx`, `core/di/container.ts`, `shared/presentation/theme/Theme.ts`.

## Decisions

1. **Collaborators (decided on 2026-12-12).** Real collaborators by default, and doubles for I/O, native modules, ports, time, randomness and forced states (rule 4). Each file's own logic is tested in its own test file (rules 2 and 3). A strict policy of doubles for every collaborator was discarded: a bug in `Money` is supposed to fail the service test.
2. **The 19 files in Decision needed (approved on 2026-12-12).** The earlier decision (2026-12-12) excluded these 14 from BDD: mock APIs, messages, providers and navigators. This decision is about unit tests. Recommended: test `transactionsApi` only, because it decides the outcome of each transaction (60% success, 10% insufficient funds, 15% network, 10% timeout, 5% unknown). Exclude the other 18: `authMock`, `walletApi`, `mockUsers`, the four providers, the three messages and constants files, the four navigators and the three root files (`App.tsx`, `container.ts`, `Theme.ts`). `CustomDrawerContent`'s logout logic lives in `useLogout`, which has its own test.

## Plan

Work by context, from the shared code up, because contexts depend on shared code.

1. **Decide.** Answer the decisions above. Update the Scope section with the result.
2. **Write the 20 missing files.** One context at a time: shared, authentication, contacts, wallet, transactions. For each file, write `X.test.ts(x)` that asserts the file's own logic, with real collaborators and doubles only where rule 4 requires them. Run the file test alone before moving on.
3. **Review the 69 existing tests against rule 2.** For each file, check that its own logic is asserted in its own test. When a lower module's logic is only checked through a higher module's test, add the lower module's test. Do not delete the higher module's test.
4. **Fill the decided groups.** Add tests for the groups chosen in Decisions.
5. **Verify.** Run `yarn lint`, `yarn test`, `yarn format:check` and `npx tsc --noEmit`, then invoke the `verify` skill.

Each context is one commit, so review stays small. Commits are made by the user, following the `commit` skill.

## Acceptance criteria

- Every required file has its own test file (`X.test.ts(x)` next to it).
- Every required file has its own test, and no lower module's logic is only checked through a higher module's test.
- The manual review in step 3 is recorded, with each change listed.
- The Decision needed files are either tested or excluded, as decided.
- `yarn lint`, `yarn test`, `yarn format:check` and `npx tsc --noEmit` pass.
- No test is removed or weakened to get a passing run. A changed assertion keeps its case.

## Open questions

- Should `contacts/presentation/components/ContactPicker/ContactPicker.integration.test.tsx` move to the integration folder? It is an integration test, so it does not count as a unit test. This is for the integration spec.
