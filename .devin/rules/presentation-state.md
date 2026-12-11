---
description: React Native presentation rules for Zustand stores, hooks, lists, accessibility and performance
trigger: always_on
---

# Presentation, State and UI

## Zustand stores
- Stores are UI state adapters in `presentation/`. They hold state for the UI, not business rules.
- One store per bounded context or domain (for example `authStore`, `walletStore`, `transactionsStore`).
- Give every action a descriptive, typed name. Do not expose raw `set` to components.
- Call use cases from store actions or from hooks; do not duplicate use case logic in the store.
- Use selectors to subscribe to the smallest slice of state a component needs.
- Use `persist` middleware only for data that must survive app restarts (for example the session), backed by AsyncStorage through an infrastructure adapter.
- Do not read another context's store. Use its use case or published type.
- The store module exports only its factory (for example `createAuthStore`) and never imports `core/`.
- The store instance is created in its provider, `src/core/di/providers/<Name>Provider/<Name>Provider.ts`, next to the use cases it needs (for example `useAuthStore` in `AuthProvider.ts`). Hooks and screens import the instance from that provider module.

## Hooks
- Hooks connect presentation to use cases. They return state and callbacks, not raw use case objects.
- Hooks expose the four UI states: `loading`, `error`, `success` and `empty`.
- Hooks are tested with mocked use cases.

## Lists
- Use `FlatList` or `SectionList` for lists, not `ScrollView` with `map`.
- Provide a stable, unique `keyExtractor` based on the domain `id`. Do not use array indexes as keys.
- Memoize `renderItem` and list item components when they are reused.

## Accessibility
- Give every input a descriptive label.
- Touch targets are at least 44x44.
- Text and background meet adequate color contrast.
- Feedback for taps and actions is visible (state change, pressed style).

## Performance
- Avoid unnecessary re-renders: selectors, `React.memo`, stable callbacks.
- Lazy load screens and heavy components when it improves startup time.
