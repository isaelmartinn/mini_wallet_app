# ADR 0001: Hexagonal Architecture with Domain-Driven Design

## Status

Accepted. Partially superseded by ADR 0002 for the use case input and output contract. The rest of this decision remains accepted.

## Context

The Mini Wallet App started as a feature-based React Native application. Screens, hooks, Zustand stores, mock APIs and native module wrappers are organized by technical role and by feature folder (`src/features/*`, `src/store/*`, `src/api/*`, `src/services/*`, `src/hooks/*`). See `.specs/hexagonal-ddd/current-state-analysis.md` for the full inventory.

In this structure, business rules are spread across the codebase. Transaction validation lives in `src/features/transactions/utils/validation`, and screens call store setters and validation utilities directly. The wallet store reads the current user through `useAuthStore.getState()`, which couples two features together. Because business logic is mixed with UI state and with infrastructure calls, unit testing the rules requires rendering components or mocking React Native, and changing a data source (mock API to real backend, or the native contacts module) touches many files.

The product will keep growing: authentication, wallet balance and history, transaction flow, and contacts are the current bounded contexts, and each one has its own vocabulary (contact, wallet, transaction, identifier, permission). Without explicit boundaries, these concepts will keep leaking into each other.

The migration must not break the app at any point. Each phase has to leave `yarn lint` and `yarn test` passing and must preserve runtime behavior. The team works on a single codebase with a small number of developers, so the solution should not add heavy frameworks or new dependencies. The project pins exact dependency versions and already uses Jest, React Native Testing Library, Zustand and React Navigation.

Tensions in these forces:

- A clean separation of layers gives testability and long-term maintainability, but it adds files, indirection and boilerplate for a small app.
- Incremental migration keeps the app working, but for a period the old and new structures must coexist, with re-export shims and wrapper hooks.
- Hexagonal ports and adapters make infrastructure replaceable, but the current infrastructure is mock data and a native module, so the benefit is mostly deferred until a real backend exists.

## Decision

We will organize each bounded context under `src/contexts/<context-name>/` using hexagonal architecture (ports and adapters) with DDD tactical patterns. Each context is split into four layers:

- `domain/` contains entities, value objects, domain services, domain errors and repository ports (interfaces). It is framework-agnostic and must not import React, React Native, Zustand or any infrastructure code.
- `application/` contains use cases that accept input DTOs and return output DTOs. It orchestrates domain objects and calls ports. It depends only on `domain/`.
- `infrastructure/` contains adapters that implement domain ports, such as the native contacts repository, mock API clients and AsyncStorage persistence. It may depend on React Native and external libraries.
- `presentation/` contains React hooks, components, screens and Zustand stores acting as UI state adapters. It depends on `application/` use cases and `domain/` types.

Dependencies point inward only: `presentation` and `infrastructure` depend on `application`, which depends on `domain`. `domain` depends on nothing.

Cross-context and shared code lives in `src/shared/` (for example `shared/domain/result` and `shared/domain/errors`). Composition happens in a single composition root under `src/core/di/`, where providers build adapters and use cases, and `container.ts` exposes ready-to-use instances to presentation. Presentation never instantiates infrastructure adapters directly.

Business rules are placed according to their scope: simple validations live in value objects, invariants about a single entity live in the entity, rules that involve several entities live in domain services, and sequencing and port calls live in use cases.

Use cases return a `Result<T>` instead of throwing. Infrastructure adapters may throw internally, but they must map failures to `Result.fail(...)` with a typed domain or application error at the boundary. `Result` is a small, dependency-free helper in `src/shared/domain/result/`.

Dependency injection is manual, using factory functions and providers. We will not add a DI library.

Tests live next to the module they test (for example `Contact.test.ts` beside `Contact.ts`). We will not create a centralized `__tests__` folder.

The migration is incremental and is tracked in `.specs/hexagonal-ddd/`. Contacts is migrated first, followed by authentication, wallet and transactions. Legacy folders are removed only in the final cleanup phase, once no imports reference them.

Path aliases `@contexts/*`, `@shared/*` and `@core/*` are added next to the existing `@/*` alias.

## Consequences

Business rules become testable without rendering components or mocking React Native. Domain and application code can be unit tested with plain Jest and in-memory fakes, which makes the validation and use case tests simpler and faster.

Infrastructure becomes replaceable. Moving from mock APIs to a real backend, or changing how contacts are read, means writing a new adapter that implements an existing port. Use cases and screens do not change.

Each context has a clear vocabulary and clear boundaries. Cross-context reads go through use cases or published types rather than through another feature's store, which removes the coupling between wallet and auth.

The layering adds files and boilerplate. A simple feature now needs entities or value objects, a port, a use case, an adapter, a provider and a hook. For a small app this is more code than the original structure required, and developers need to learn the layer rules.

During the migration the old and new code coexist. Wrapper hooks such as `src/hooks/useContacts` and re-export shims exist until imports are redirected. This temporarily increases the number of places a developer must look, and the migration phases must be completed to remove them.

The `Result<T>` contract makes error handling explicit and typed, but every use case caller must unwrap results. Developers must not throw from domain or application code, and reviewers must check that adapters map exceptions at the boundary.

Manual DI keeps the dependency count at zero, but wiring is written by hand in providers and the container. Adding a context means updating the composition root, and mistakes there surface at runtime rather than at compile time.

Some project rules in `.ai/rules.md` conflict with this architecture and must be updated: the feature-based folder structure (`src/features/[feature]/`), the rule to place domain types in `src/types/`, and the reference to `DECISIONS.md`. Until those rules are updated, contributors and AI assistants will receive contradictory guidance. This ADR takes precedence for architecture decisions.

Zustand stores stay in the presentation layer as UI state adapters. This keeps global state simple, but it means store logic must not contain business rules; those belong in use cases.

The architecture-reference document asks that no additional documentation about the migration be created, except the phase plans. This ADR is an exception that records an architectural decision, and future ADRs should be limited to decisions that affect structure, dependencies, interfaces or construction techniques.

ADRs are numbered sequentially and are never renumbered or reused. If this decision is later reversed, this file is kept and its status is changed to `Superseded` with a reference to the replacing ADR.
