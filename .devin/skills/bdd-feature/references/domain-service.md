# Features in domain services

Example: `src/contexts/transactions/domain/services/TransactionValidationService/TransactionValidationService.feature` and `TransactionValidationService.spec.ts`.

## What the steps do

- The service is created once at module level: `const service = new TransactionValidationService();`.
- Given steps set the balance as a `Money` value. When steps call the service method (`validateAmount`, `validateRecipient`) and keep the `Result`.
- Then steps assert the outcome with `instanceof` for amount errors, and with `assert.deepEqual(error.fields, {...})` for recipient field errors.
- Value objects are real, not mocked. The service is the system under test.

## Scenarios that fit this layer

- Each rule of the service, with a positive and a negative case.
- Boundary values: zero, negative, the exact transfer limit (accepted), one peso above it (rejected), the exact balance.
- Precedence: a scenario where two rules fail and only the first one is reported. The current example is "Check the transfer limit before the balance".
- Field errors: each field with its own reason (`REQUIRED`, `TOO_SHORT`, `INVALID`).

## Step conventions in this layer

- Use one When step per input shape. A step with two parameters (`name` and `account`) is fine when the rule needs both.
- Keep the result variables at module level and reset them in a `Before` only if the file needs it.
- Write the expected field errors as objects in the Then step, so the feature reads as a table of rules.

## Checklist

- Do not mock value objects or errors.
- Assert the error type or the field map, not the message text. Messages belong to the presentation messages module.
- Every rule in the service has at least one scenario.
