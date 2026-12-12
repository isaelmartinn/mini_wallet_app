---
description: Code style, naming, imports and file layout for all source code
trigger: always_on
---

# Code Style

## Language
- All code, comments, identifiers, file names, folder names and technical docs are in English.
- UI strings shown to the user may be in Spanish.

## TypeScript
- Do not use `any`. Use specific types, interfaces or `unknown` when the type is truly unknown.
- Type props, state and function return values explicitly.
- Prefer interfaces for object shapes and union types for finite states.
- Functions and hooks that take more than one parameter receive a single options object, typed with an interface. Do not use positional parameters.

## Imports
- Do not use relative imports that go up more than one directory (`../../`). A relative import may go up one level only to reach a sibling module folder: `../Sibling/Sibling`.
- Same module folder: `./File`. Child folder: `./Child/Child`.
- Another module in the same context (any layer): alias to the module file, for example `@contexts/wallet/domain/entities/Wallet/Wallet`. Layers inside a context have no barrel.
- Another context: its root only, for example `@contexts/wallet`. Never import its internal files. ESLint (`no-restricted-imports`) enforces this.
- `core/di`, the composition root, may import module files of any context.
- An import that would close a cycle through a barrel uses the module file alias.
- Shared and core code: `@shared/domain`, `@shared/presentation`, `@shared/infrastructure`, `@core/di`, `@core/navigation`.
- Order imports: external packages, then aliases, then relative imports.

## Folder layout
- Each module lives in a folder with its exact name: `Name/Name.ts(x)`, its test `Name/Name.test.ts(x)`, and `Name/Name.styles.ts` for components. This applies to components, hooks, screens, use cases, entities, value objects, errors, repository ports, DTOs, stores, providers, messages and adapters.
- Folders below a layer root contain only module folders, never loose module files.
- Do not create `index.ts` inside module folders or category folders.
- Each context has one `index.ts` at its root: its public API. It re-exports by name only what other contexts or `core/navigation` use.
- Shared and core roots have one barrel each: `src/shared/{domain,presentation,infrastructure}/index.ts` and `src/core/navigation/index.ts`. `src/core/di/` has no barrel. Layers inside a context have no barrel.
- These files stay loose: `src/App.tsx`, `src/contexts/transactions/presentation/{constants,types}.ts`, `src/shared/presentation/navigation/types.ts`, `src/shared/presentation/types/images.d.ts`, `src/core/di/container.ts`, `src/shared/presentation/theme/Theme.ts`.
- Tests sit next to the module they test. Do not create `__tests__` folders.
- BDD files sit in the module folder too: `Name/Name.feature` and the step definitions in `Name/Name.spec.ts`.
- Do not add new code under the legacy folders (`src/features/*`, `src/store/*`, `src/api/*`, `src/services/*`). New code goes under `src/contexts/*`, `src/shared/*` or `src/core/*`.

## Styles
- No inline styles. Use `StyleSheet.create()` in the `.styles.ts` file next to the component.
- Take colors, spacing and typography from `src/shared/presentation/theme/`. Do not hardcode design values in components.

## Components
- Keep components small and with a single responsibility.
- Move logic into custom hooks; components render and wire callbacks.
- Use composition over inheritance.
- Use `React.memo`, `useMemo` and `useCallback` when there is a measured or obvious re-render cost, not by default.

## Formatting and linting
- Follow the Prettier and ESLint configuration in the repo. Run `yarn lint` and `yarn format:check` before finishing a change.
