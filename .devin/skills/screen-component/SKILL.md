---
name: screen-component
description: Create or change a React Native component or screen with its styles and tests. Use it for rendering and wiring callbacks. Not for logic, which goes in a hook (presentation-state), or for the store.
allowed-tools:
  - read
  - grep
  - glob
  - exec
  - edit
  - write
  - skill
permissions:
  allow:
    - Exec(yarn test:unit)
    - Exec(yarn test:integration)
    - Exec(yarn test:bdd)
    - Exec(yarn lint)
    - Exec(yarn typecheck)
    - Exec(yarn arch:check)
    - Exec(yarn format:check)
    - Exec(git status)
    - Exec(git diff)
  deny:
    - Exec(git commit)
    - Exec(git push)
    - Exec(git reset)
    - Exec(git checkout)
    - Exec(yarn add)
    - Exec(yarn remove)
triggers:
  - user
  - model
---

Create or change a component or screen. Follow `.devin/rules/presentation-state.md`, `code-style.md` and `testing.md`. The points below are the ones that break most often in this layer.

## Key rules

- Logic lives in hooks (`presentation-state` skill). Components render and wire callbacks.
- Styles go in `Name.styles.ts` with `StyleSheet.create()`. No inline styles. Design values come from the theme only.
- Keep `testID`s stable. Tests and `e2e/` use them.
- Touch targets are at least 44x44, with `hitSlop` when the visual size is smaller. Inputs have accessibility labels.
- Lists use `FlatList` or `SectionList` with a `keyExtractor` based on the domain `id`.
- UI strings come from the messages module, in Spanish.

## Component and screen

Components render. They wire callbacks from hooks and do not contain business rules.

### Rules

- Screens: `src/contexts/<context>/presentation/screens/<Name>Screen/<Name>Screen.tsx`. Sub-components: `.../<Name>Screen/components/<Sub>/<Sub>.tsx`.
- Shared components are in `src/shared/presentation/components/` (`Button`, `Input`, `Skeleton`). Reuse them before creating a new one.
- Every component folder has `Name.tsx`, `Name.styles.ts` and `Name.test.tsx`.
- Styles: `StyleSheet.create()` in `Name.styles.ts`. No inline style objects in JSX.
- Design values come from `@shared/presentation/theme/Theme`. No hex literals outside `Theme.ts`.
- Keep `testID`s stable. Tests and the Maestro flows in `e2e/` use them.
- Touch targets are at least 44x44 (use `hitSlop` when the visual size is smaller). Every input has a descriptive accessibility label.
- Lists use `FlatList` or `SectionList` with `keyExtractor` based on the domain `id`.
- Use `React.memo`, `useMemo` or `useCallback` only when a re-render cost is measured or obvious.
- UI strings come from the messages module, in Spanish.
- A screen is exported from the context root `index.ts` only when another context or `core/navigation` uses it.

### Example

`src/contexts/transactions/presentation/screens/SummaryScreen/SummaryScreen.tsx` with `SummaryScreen.styles.ts` and `SummaryScreen.test.tsx`.

### Tests

- Render each state the component shows (empty, loading, error, success) and assert the text or `testID`.
- Trigger each callback with `fireEvent` and assert it was called once with the expected argument.
- Assert behavior, not styles or the component tree.
- Use `Name.integration.test.tsx` next to the screen when the test needs the real DI container with mocked native modules or APIs (`AmountScreen.integration.test.tsx`).


## Verify and report

- Invoke the `tdd` skill for each behavior. For business rules visible through the module, use the `bdd-feature` skill.
- Run `yarn test:unit`, `yarn test:bdd`, `yarn lint`, `yarn typecheck` and `yarn arch:check`.
- Report the files, the tests and each check result. Do not commit. Invoke the `verify` skill before saying the work is complete.
