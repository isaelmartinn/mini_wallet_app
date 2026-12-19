# Value object

A value object has no identity. It is immutable, compared by value, and validates its input in a static factory.

## Rules

- Location: `src/contexts/<context>/domain/value-objects/<Name>/<Name>.ts`, or `src/shared/domain/value-objects/` when every context uses it (for example `Money`).
- Private constructor. Expose a static factory `create(raw)` that returns `Result<Name>`. Never return a half-built instance.
- Invalid input returns `Result.fail(new <Specific>Error(...))`. The error extends `DomainError` (see `references/domain-error.md`).
- Trim and normalize inside the factory. Keep the rule in the value object, not in the UI.
- No setters. Every change returns a new instance.
- Expose `equals(other)` when the value is compared by value. `Money.equals` is the pattern.
- Use `Result.fail<T>(...)` with the type argument when the inferred type is not enough.

## Example

`src/contexts/transactions/domain/value-objects/RecipientName/RecipientName.ts`

```ts
import { Result } from '@shared/domain';
import { InvalidRecipientError } from '@contexts/transactions/domain/errors/InvalidRecipientError/InvalidRecipientError';

const MIN_LENGTH = 3;

export class RecipientName {
  private constructor(readonly value: string) {}

  static create(raw: string): Result<RecipientName> {
    const name = raw.trim();

    if (!name) {
      return Result.fail(new InvalidRecipientError({ name: 'REQUIRED' }));
    }

    if (name.length < MIN_LENGTH) {
      return Result.fail(new InvalidRecipientError({ name: 'TOO_SHORT' }));
    }

    return Result.ok(new RecipientName(name));
  }
}
```

Other examples: `AccountOrPhone`, `Recipient`, and `Money` in `src/shared/domain/value-objects/Money/Money.ts`.

## Test

`RecipientName.test.ts` next to the module. Cover valid input, each invalid input and the trimmed value. Check failures with `result.isFail()` and `result.error` with `toBeInstanceOf`. Read `value` only after `isOk()`.

