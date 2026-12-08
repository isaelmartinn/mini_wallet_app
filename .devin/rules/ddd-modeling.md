---
description: Domain-Driven Design modeling rules for entities, value objects and business rules
trigger: always_on
---

# DDD Modeling

## Entities vs value objects
- An entity has identity (an `id`) and can change over time. Examples: `User`, `Wallet`, `Transaction`.
- A value object has no identity, is immutable and is compared by value. Examples: `Email`, `PhoneNumber`, `Money`, `Amount`.
- Create value objects with a static factory that validates input and returns a `Result`, never a half-built instance.
- Value objects expose `equals(other)` and never mutate. Return a new instance for every change.

## Where business rules live
- Simple validations on a single value (format, range, length): inside the value object. This is preferred.
- Invariants about one entity (for example "a transaction cannot be confirmed twice"): inside the entity.
- Rules that involve several entities or aggregates: a domain service.
- Sequencing, calling ports and combining results: a use case.
- UI state, rendering and user feedback: presentation.
- Do not put business rules in components, hooks, Zustand stores or API adapters. The current `src/features/transactions/utils/validation` and `src/store/*` logic must move to these locations as the migration progresses.

## Money and amounts
- Model money with a `Money` or `Amount` value object that holds the currency and the value.
- Do not use floating-point numbers for stored or calculated monetary amounts. Store amounts in the smallest currency unit as integers, or use a decimal library already approved in the project.
- Check for non-positive amounts, insufficient balance and currency mismatch in the domain, not in the UI.

## Ubiquitous language
- Use the same names as the domain in code, tests and feature files: contact, wallet, transaction, recipient, identifier, permission.
- Name use cases as verbs: `GetContactsUseCase`, `RequestContactsPermissionUseCase`, `SendTransactionUseCase`.
- Name domain errors after the business situation: `ContactsPermissionError`, `InsufficientBalanceError`.

## Aggregates and repositories
- Access aggregates through their root only.
- Define one repository port per aggregate root, in `domain/repositories/`.
- Repositories return domain entities, never DTOs from the API or native module.
