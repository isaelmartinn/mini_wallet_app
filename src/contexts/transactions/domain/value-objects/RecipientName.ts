import { Result } from '@shared/domain/result';
import { InvalidRecipientError } from '@contexts/transactions/domain/errors';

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
