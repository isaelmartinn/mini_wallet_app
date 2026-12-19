---
name: use-case
description: Create or change a use case and the ports it needs in the application layer. Use it when a user action sequences domain objects and calls ports. Not for domain rules (domain-model), adapters (infrastructure-adapter) or screens (screen-component).
allowed-tools:
  - read
  - grep
  - glob
  - exec
  - edit
  - write
  - skill
permissions:
  allow:
    - Exec(yarn test:unit)
    - Exec(yarn test:integration)
    - Exec(yarn test:bdd)
    - Exec(yarn lint)
    - Exec(yarn typecheck)
    - Exec(yarn arch:check)
    - Exec(yarn format:check)
    - Exec(git status)
    - Exec(git diff)
  deny:
    - Exec(git commit)
    - Exec(git push)
    - Exec(git reset)
    - Exec(git checkout)
    - Exec(yarn add)
    - Exec(yarn remove)
triggers:
  - user
  - model
---

Create or change a use case and its ports. Follow `.devin/rules/hexagonal-architecture.md`, `error-handling.md` and `code-style.md`. The points below are the ones that break most often in this layer.

## Key rules

- Ports and services come in through the constructor, as `private readonly` parameters. No singletons or stores inside a use case.
- `execute` receives primitives from the UI, creates value objects with their factories and returns `Result<T>` with domain outputs (ADR 0002).
- A use case does not read another context's store. It uses a port or the other context's published use case.
- Name use cases as verbs: `SetAmountUseCase`, `ProcessTransactionUseCase`.

## Use case

A use case sequences domain objects and calls ports. It is the entry point of one user action.

### Rules

- Location: `src/contexts/<context>/application/use-cases/<Name>UseCase/<Name>UseCase.ts`. The name is a verb: `SetAmountUseCase`, `ProcessTransactionUseCase`.
- Ports and services come in through the constructor, as `private readonly` parameters. Never reach for a singleton or a store inside the use case.
- `execute` receives primitives from the UI (for example the typed amount text). It creates the value objects with their factories, and returns `Result<T>` with domain outputs.
- Invalid input fails with a `ValidationError` from the factory. Do not check input with `if` statements in the use case when a value object already validates it.
- Use `async` only when a port is async. Keep the flow as `flatMap` chains when every step returns a `Result`.
- Do not read another context's store. Get what you need through a port or the other context's published use case (see `WalletGateway`).
- Do not return DTOs. Return entities and value objects (ADR 0002).

### Examples

- Synchronous chain: `src/contexts/transactions/application/use-cases/SetAmountUseCase/SetAmountUseCase.ts`. `Money.fromDecimalString` then `getBalance` then `validateAmount`.
- Async with a short-circuit: `src/contexts/transactions/application/use-cases/ProcessTransactionUseCase/ProcessTransactionUseCase.ts`. It returns early on a missing recipient or a failed validation, and it calls the bank port only after validation passes.

```ts
export class SetAmountUseCase {
  constructor(
    private readonly walletGateway: IWalletGateway,
    private readonly validationService: TransactionValidationService,
  ) {}

  execute(amountText: string): Result<Money> {
    return Money.fromDecimalString(amountText, MXN).flatMap(amount =>
      this.walletGateway
        .getBalance()
        .flatMap(balance => this.validationService.validateAmount(amount, balance)),
    );
  }
}
```

### Tests

- Unit test `Name.test.ts` next to the use case. Mock the ports with `jest.fn` typed as the port interface, as in `SetAmountUseCase.test.ts`. Cover success, each failure, and that a port is not called when validation fails.
- Gherkin `Name.feature` and `Name.spec.ts` for the business rules. Use the `bdd-feature` skill, reference `bdd-feature/references/use-case.md`.

## Port (repository or gateway)

A port is the interface that the domain or application needs from the outside world. Infrastructure implements it.

### Rules

- Location: `src/contexts/<context>/domain/repositories/I<Name>/I<Name>.ts`.
- Name it `I<Name>`. Use `Repository` for an aggregate root (`IWalletRepository`, `ITransactionsRepository`). Use `Gateway` for a port that reaches another context or a capability (`IWalletGateway`).
- Use domain types only: entities, value objects, `Result` and `Money`. Never a DTO from an API or a native module.
- Methods return `Result<T>` or `Promise<Result<T>>` for failures they expect.
- One port per aggregate root. Keep it small: only the methods a use case needs.
- The file contains only the interface and its small input types (for example `WalletDebit`).

### Example

`src/contexts/transactions/domain/repositories/IWalletGateway/IWalletGateway.ts`

```ts
import type { Result } from '@shared/domain';
import type { Money } from '@shared/domain';

export interface WalletDebit {
  id: string;
  amount: Money;
  date: string;
  description: string;
  recipientName: string;
}

export interface IWalletGateway {
  getBalance(): Result<Money>;
  recordDebit(debit: WalletDebit): Promise<Result<void>>;
}
```

### Tests

The interface has no test. Test the adapter that implements it (the `infrastructure-adapter` skill) and the use cases that depend on it, with a scripted fake or `jest.fn` typed as the port (see Use case above).


## Verify and report

- Invoke the `tdd` skill for each behavior. For business rules visible through the module, use the `bdd-feature` skill.
- Run `yarn test:unit`, `yarn test:bdd`, `yarn lint`, `yarn typecheck` and `yarn arch:check`.
- Report the files, the tests and each check result. Do not commit. Invoke the `verify` skill before saying the work is complete.
