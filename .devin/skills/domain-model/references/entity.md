# Entity

An entity has an identity (`id`) and can change over time. Its invariants about its own state live inside it.

## Rules

- Location: `src/contexts/<context>/domain/entities/<Name>/<Name>.ts`.
- The constructor receives value objects and entities, not raw primitives.
- A state change returns a new instance, or a `Result<Entity>` when it can fail. Do not mutate fields from outside.
- Invariants of this entity only, for example "the balance never goes below zero" or "a duplicate transaction id is ignored". Rules that involve several entities go to a domain service.
- No React, persistence or API code.

## Examples

- `src/contexts/wallet/domain/entities/Wallet/Wallet.ts`: `debit(amount)` returns `Result<Wallet>` and fails with `InsufficientBalanceError`. `addTransaction(transaction)` ignores an id that is already recorded.
- `src/contexts/transactions/domain/entities/TransactionDraft/TransactionDraft.ts`: `withAmount` and `withRecipient` return a new draft.

Pattern for a state change, as in `Wallet.debit`:

```ts
debit(amount: Money): Result<Wallet> {
  return this.balance
    .subtract(amount)
    .flatMap(balance =>
      balance.cents < 0
        ? Result.fail<Wallet>(new InsufficientBalanceError())
        : Result.ok(new Wallet(balance, this.transactions)),
    );
}
```

Prefer `flatMap` chains over `getOrThrow` when the operation can fail.

## Tests

- Unit test `Name.test.ts` next to the entity: each invariant, valid and invalid cases, and that the original instance is unchanged.
- Gherkin `Name.feature` next to the entity when the invariant is a business rule. Use the `bdd-feature` skill, reference `bdd-feature/references/domain-entity.md`.

