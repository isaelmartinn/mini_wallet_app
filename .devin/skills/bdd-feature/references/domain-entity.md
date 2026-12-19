# Features in domain entities

Example: `src/contexts/wallet/domain/entities/Wallet/Wallet.feature` and `Wallet.spec.ts`.

## What the steps do

- The Given step builds the entity with its value objects: `new Wallet(pesos(500), [transaction(id)])`.
- The When step calls an entity method (`debit`, `addTransaction`) and keeps the returned `Result` or the new instance.
- The Then steps assert the entity state (`balance.cents`, the list of transaction ids) or the failure class (`instanceof InsufficientBalanceError`).
- There are no ports, no fakes and no use case. The entity is the system under test.

## Scenarios that fit this layer

- Invariants: the balance never goes below zero, a duplicate id is ignored, the newest transaction goes first.
- Boundaries: debiting the whole balance succeeds, one cent more fails.
- The failure keeps the old state: after a rejected debit, the balance is unchanged.

## Step conventions in this layer

- Helper at the top of the spec: `const pesos = (value: number): Money => Money.fromCents(value * 100, MXN).getOrThrow();`. Steps speak in pesos, the entity stores cents.
- `Before` resets the variables the file owns (`wallet`, `debitResult`) and nothing else.
- Use a small factory for test data (`transaction(id)`) so the Given steps stay one line.

## Checklist

- Each step calls the entity directly, not a use case.
- Assertions check state or the error class, not the implementation of `subtract`.
- The scenario name states the rule in business words.
