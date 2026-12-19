# Zustand store

A store is a UI state adapter. It holds what the UI shows and calls use cases. It holds no business rules.

## Rules

- Location: `src/contexts/<context>/presentation/store/<name>Store/<name>Store.ts`.
- Export a factory `create<Name>Store(dependencies)` that takes one options object typed with an interface (`TransactionFlowDependencies`). The factory receives the use cases. It does not import `core/`.
- The instance is created in the provider (`di-wiring` skill, `references/provider.md`), not in the store file.
- State is an interface. Each action has a descriptive, typed name (`setAmount`, `processTransaction`, `reset`). Do not expose raw `set`.
- An action calls a use case, stores the result and returns it. Do not repeat use case logic in the store.
- `persist` only for the session, through the AsyncStorage adapter (`AuthSessionStorage`).
- Components subscribe with selectors to the smallest slice they need: `useTransactionFlowStore(state => state.reset)`.
- Never read another context's store. Use its use case.

## Example

`src/contexts/transactions/presentation/store/transactionFlowStore/transactionFlowStore.ts`

`createTransactionFlowStore({ setAmountUseCase, setRecipientUseCase, processTransactionUseCase })` returns a `create<TransactionFlowState>` store. `setAmount` calls the use case and, on success, stores the new draft through the entity's `withAmount`.

## Tests

`Name.test.ts` next to the store. Pass mocked use cases to the factory, call each action and assert the state. Assert that a failure leaves the draft unchanged.

