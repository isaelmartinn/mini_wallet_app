# Features in use cases

Examples:
- `src/contexts/wallet/application/use-cases/RecordDebitUseCase/RecordDebitUseCase.feature` with a scripted repository
- `src/contexts/authentication/application/use-cases/LoginUseCase/LoginUseCase.feature` with a scripted auth repository
- `src/contexts/transactions/application/use-cases/ProcessTransactionUseCase/ProcessTransactionUseCase.feature` with a Background and a Scenario Outline keyed by error type

## What the steps do

- The use case is built in the When step, with the fakes the Given steps configured. Example: `new RecordDebitUseCase(walletState, api)`.
- The ports are replaced by scripted fakes: small classes declared in the spec file that implement the port interface. A Given step sets the outcome (`api.recordOutcome = Result.fail(...)`). Fakes count calls, so a Then step can assert "the API is not called".
- Then steps assert the `Result` (`isOk()`, `instanceof` on the error) and the state the fakes or the entities hold.
- `Before` creates new fakes and clears the result for every scenario.

## Scenarios that fit this layer

- The happy path, once.
- Each failure the port can return, mapped to its domain error. Use a Scenario Outline with the error types as Examples (see `ProcessTransactionUseCase.feature`).
- The "not called" rules: a validation failure never reaches the port. Assert the port has zero calls.
- The "unchanged" rules: after a failed port call, the state is the same as before.

## Step conventions in this layer

- Give each fake its own state and a counter. Name the Given steps after the port in business words: "the API records debits", "the auth service knows the user", "the bank fails the transfer". Keep this wording distinct from other specs, because the registry is shared.
- Use `Background` for the setup that every scenario needs (`the wallet holds 500 pesos`), not for the outcome.
- Assert user-facing messages only when the use case returns them (`result.error.message` in LoginUseCase). Otherwise assert the error class.
- Keep the fakes in the spec file. Do not mock the use case, and do not import the adapter that implements the port.

## Checklist

- Every port call that a business rule forbids is covered by a "not called" check.
- Step texts are unique across `src/**/*.spec.ts`.
- The Before hook resets only this file's fakes and variables.
