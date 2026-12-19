# Provider (composition root)

A provider builds the adapters, the use cases and the store of one context. It is the only place that knows the concrete classes.

## Rules

- Location: `src/core/di/providers/<Name>Provider/<Name>Provider.ts`. The folder and the file have the same name.
- Order inside the file: adapters first, then services, then use cases with their ports, then the export object, then the store hook.
- Export one object named after the context (`TransactionsProvider`) and, when the context has a store, `useXStore = createXStore(XProvider)`.
- Presentation imports the store and the use cases from this provider module. It does not import adapters.
- A context that needs another context uses its published use cases through `@contexts/<name>` (see `WalletProvider` and `WalletGateway`). Pass the current user id as a function, not a store read.
- Adding a context means adding its provider to `src/core/di/container.ts`, in the `di` object.
- Debug-only controls (`__DEV__`) come from `src/core/debug`, never from a context.

## Example

`src/core/di/providers/TransactionsProvider/TransactionsProvider.ts`

```ts
const repository = new TransactionsApiRepository({
  api: createTransactionsApi({ getForcedOutcome: forcedOutcomeControl.get }),
});
const validationService = new TransactionValidationService();

export const TransactionsProvider = {
  repository,
  setAmountUseCase: new SetAmountUseCase(walletGateway, validationService),
  processTransactionUseCase: new ProcessTransactionUseCase(repository, walletGateway, validationService),
};

export const useTransactionFlowStore = createTransactionFlowStore(TransactionsProvider);
```

## Tests

Providers have no unit test. The integration tests in `src/core/flows/` and the screen integration tests exercise the real wiring with mocked native modules or APIs.

