---
description: Hexagonal architecture layers, dependency direction and composition root (see docs/adr/0001-hexagonal-ddd-architecture.md)
trigger: always_on
---

# Hexagonal Architecture

Source of truth: `docs/adr/0001-hexagonal-ddd-architecture.md` and `.specs/hexagonal-ddd/architecture-reference.md`. If this rule and the ADR disagree, follow the ADR and flag the difference.

## Structure

- Each bounded context lives in `src/contexts/<context>/` with four layers:
  - `domain/`: entities, value objects, domain services, domain errors, repository ports (interfaces).
  - `application/`: use cases that take domain inputs (value objects created inside the use case) and return domain outputs. DTOs appear only at infrastructure and published context boundaries (see ADR 0002). Orchestrates domain objects and calls ports.
  - `infrastructure/`: adapters that implement ports (native modules, mock APIs, AsyncStorage).
  - `presentation/`: React hooks, components, screens and Zustand stores as UI state adapters.
- Cross-context and shared code lives in `src/shared/`.
- Dependency wiring lives only in the composition root, `src/core/di/`.

## Dependency direction

- `domain` imports nothing from other layers, React, React Native, Zustand or any third-party library.
- `application` imports only from `domain` and `shared`.
- `infrastructure` implements `domain` ports and may import `application` and `domain`. It must not import `presentation`.
- `presentation` imports from `application` and `domain` (types). It must not import `infrastructure` directly.
- Presentation gets use cases from the composition root, for example `import { contactsUseCases } from '@core/di/container'`. It never constructs adapters, calls native modules, APIs or AsyncStorage directly.

## Ports and adapters

- Define a port as an interface in `domain/repositories/` (for example `IContactsRepository`).
- Implement it in `infrastructure/` (for example `NativeContactsRepository`).
- Use cases receive ports through their constructor. Never reach for a global singleton inside a use case.

## Cross-context access

- A context reads another context only through its use cases or its published types (`index.ts` barrel).
- Never read another context's store or internal files. The wallet must not call `useAuthStore.getState()`; it receives the current user through a port or use case.

## Dependency injection

- Keep DI manual: factory functions and providers in `src/core/di/providers/*`, with a single `container.ts` that exposes ready-to-use instances.
- Do not add a DI library.
- Adding a context means adding its provider and registering it in `container.ts`.

## Migration

- Do not break app behavior. Each change must keep `yarn lint` and `yarn test` passing.
- Temporary re-export shims and wrapper hooks (for example `src/hooks/useContacts`) are allowed only while the migration is in progress. Remove them when all imports are redirected.
- Legacy folders are removed only in the final cleanup phase, after no imports reference them.
