# Domain service

A domain service holds a business rule that involves several value objects or entities and does not belong to one of them.

## Rules

- Location: `src/contexts/<context>/domain/services/<Name>/<Name>.ts`.
- Stateless class. Methods take domain objects and return `Result<T>`.
- Single-value checks stay in the value object. Single-entity invariants stay in the entity. The service combines them.
- The order of checks is part of the rule. Write a test that proves the precedence.
- Use cases receive the service in their constructor. Providers create it with `new`.

## Example

`src/contexts/transactions/domain/services/TransactionValidationService/TransactionValidationService.ts`

`validateAmount(amount, balance)` checks, in order: the amount is positive, it does not exceed the transfer limit, and it does not exceed the balance. The limit runs before the balance on purpose. `validateRecipient(name, accountOrPhone)` combines the field errors of two value objects into one `InvalidRecipientError`.

## Tests

- Unit test `Name.test.ts`: each rule, the boundary values (zero, the exact limit, the exact balance) and the precedence between rules.
- Gherkin `Name.feature` and steps in `Name.spec.ts`, next to the module, for the business rules. Use the `bdd-feature` skill, reference `domain-service.md`.
