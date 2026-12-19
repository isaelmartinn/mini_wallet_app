# New bounded context

Use this reference only when the user asks for a new context. A context is a business area with its own vocabulary (contacts, wallet, transactions, authentication).

## Structure

```
src/contexts/<name>/
  domain/            entities, value objects, services, errors, repositories (ports)
  application/       use-cases/<Verb><Noun>UseCase/
  infrastructure/    adapters that implement the ports
  presentation/      screens, components, hooks, messages, store
  index.ts           public API: only what other contexts or core/navigation use
```

- Every layer folder contains only module folders. No layer barrel.
- `index.ts` is the only barrel. It re-exports by name, and only the use cases, screens, hooks and types that other contexts or `core/navigation` need.
- Start with the domain: the entity or value objects, the port, then the use case, then the adapter, provider and screens.

## Wiring

1. Create `src/core/di/providers/<Name>Provider/<Name>Provider.ts` (see `references/provider.md`).
2. Add the provider to the `di` object in `src/core/di/container.ts`.
3. Add the context to the `no-restricted-imports` groups in `.eslintrc.js`. Each override lists the other contexts by name, so the new context must appear in every override that lists the others.
4. Run `yarn arch:check`. The dependency rules in `.dependency-cruiser.cjs` use patterns, so a new context needs no change there, but the check must pass.
5. Update the context table in `README.md` and the project layout in `DECISIONS.md` with the `docs-sync` skill.

## Tests

Each module gets its own unit test, as in the other references. Add one integration test for the critical flow of the context, with the real DI container and mocked native modules or APIs.

