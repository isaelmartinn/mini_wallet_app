# Hook

A hook connects a screen to use cases or stores. It returns state and callbacks, not raw use case objects.

## Rules

- Location: `src/contexts/<context>/presentation/hooks/use<Name>/use<Name>.ts`.
- One options object typed with an interface when it takes more than one parameter (`useInactivityTimeout({ timeoutMs, onTimeout, enabled })`).
- Return an object typed with an interface. Return callbacks that the screen wires, for example `resetTimer`.
- A hook that loads data exposes the four UI states: `loading`, `error`, `success` and `empty`. Map `Result` to these states and map errors to text through the messages module.
- Timers and side effects live in the hook. The screen decides where to navigate.
- Select the smallest slice of a store, and do not return the whole store.

## Examples

- `src/contexts/transactions/presentation/hooks/useInactivityTimeout/useInactivityTimeout.ts`: a timer that calls `onTimeout` once, reset by `resetTimer`.
- `src/contexts/transactions/presentation/hooks/useTransactionFlowReset/useTransactionFlowReset.ts`: returns one store action through a selector.

## Tests

`use<Name>.test.ts` next to the hook, with `renderHook` from `@testing-library/react-native`. Mock the store or provider module with `jest.mock`, as in `useTransactionFlowReset.test.ts`. For data hooks, cover the four states. For timers, use fake timers and assert the callback runs once.

