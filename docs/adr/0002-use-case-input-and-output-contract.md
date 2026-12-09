# ADR 0002: Use Case Input and Output Contract

## Status

Accepted. Partially supersedes the use case contract in ADR 0001.

## Context

ADR 0001 states that use cases accept input DTOs and return output DTOs. Applying this to every use case inside a bounded context adds mapping code without isolation benefits. The `contacts` context shows this: `GetContactsUseCase` takes no input and returns `Contact` entities, and `RequestContactsPermissionUseCase` returns the `ContactsPermissionStatus` value object. Both already depend only on domain types, and the presentation layer is allowed to import domain types.

The DTO boundary still matters in two places: infrastructure adapters, which receive data from native modules and APIs, and the published boundary of a context, which other contexts consume. DDD requires that a context does not depend on the internal objects of another context.

## Decision

Use cases receive domain inputs and return domain outputs inside their bounded context.

- Inputs that arrive from outside the domain (UI input, native module data, data from another context) enter the use case as primitives or DTOs.
- The use case creates the value objects from those inputs through their static factories. When the input is invalid, it returns `Result.fail` with a `ValidationError` from `@shared/domain/errors`. Domain and application code do not throw for expected failures.
- Inside the context, the use case returns entities and value objects, and presentation consumes them directly.
- Infrastructure adapters map external data to domain entities and value objects. They never expose DTOs to the application layer.
- When another context consumes a context, the consumed boundary is its `index.ts`. That boundary exposes only use cases and types that return DTOs. Until a second context consumes it, the `index.ts` may re-export the whole context.

Repositories keep the contract from ADR 0001: they return domain entities and never DTOs.

## Consequences

Use cases stay small and free of mapping code inside a context. Validation of external input happens in the domain, through value object factories, as ADR 0001 requires.

The published boundary of each context becomes an explicit contract. Changing the internal model of a context does not break other contexts as long as the DTOs at the boundary stay the same.

Reviewers must check two things: that use cases do not receive raw UI or native data without creating value objects first, and that no DTO leaks from `index.ts` in a way that exposes domain internals.

The `contacts` barrel (`src/contexts/contacts/index.ts`) re-exports the whole context for now. It must be narrowed to the DTOs and use cases intended for other contexts in the same change that introduces the first consumer.
