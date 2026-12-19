# Domain error

A domain error describes a business situation that a use case, entity or service can return as a `Result` failure.

## Rules

- Location: `src/contexts/<context>/domain/errors/<Name>/<Name>.ts`. Shared errors live in `src/shared/domain/errors/`.
- Extend `DomainError` (or `ValidationError` for invalid input). Set `this.name` to the class name.
- Name the situation, not the technical cause: `InsufficientBalanceError`, `AmountLimitExceededError`.
- When the caller needs data, carry it as a typed property. `InvalidRecipientError.fields` maps each field to its reason, and `TransactionFailedError.errorType` carries the failure type.
- Messages are English and technical. The text shown to the user lives in the presentation messages module (`transactionMessages.ts`), never in the error.
- Never throw a domain error for an expected failure. Return it inside `Result.fail`.

## Example

`src/contexts/transactions/domain/errors/InvalidAmountError/InvalidAmountError.ts`

```ts
import { DomainError } from '@shared/domain';

export class InvalidAmountError extends DomainError {
  constructor() {
    super('Amount must be greater than zero');
    this.name = 'InvalidAmountError';
  }
}
```

## Tests

`Name.test.ts` next to the error: it is an instance of `DomainError`, its `name` is set and its data is kept. Tests of the code that returns it check `toBeInstanceOf`.

