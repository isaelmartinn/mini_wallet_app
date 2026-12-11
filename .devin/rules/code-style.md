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
- Do not use relative imports that go up a directory (`../..`). Use the configured aliases: `@contexts/*`, `@shared/*`, `@core/*`.
- Order imports: external packages, then aliases, then relative imports within the same folder.
- Import from the folder barrel (`@shared/presentation/components/Button`), not from the file inside it.

## Folder layout
- Each component, hook or screen lives in its own folder named after it, containing:
  - `Name.tsx` (or `name.ts` for hooks and use cases), its unit tests, and `index.ts` (barrel export).
  - `Name.styles.ts` for components with styles.
- Tests sit next to the module they test. Do not create `__tests__` folders.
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
