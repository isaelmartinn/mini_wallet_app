import { Result } from '@shared/domain';
import { InvalidRecipientError } from '@contexts/transactions/domain/errors/InvalidRecipientError/InvalidRecipientError';

const DIGITS_LENGTH = 10;

export class AccountOrPhone {
  private constructor(readonly value: string) {}

  static create(raw: string): Result<AccountOrPhone> {
    const trimmed = raw.trim();

    if (!trimmed) {
      return Result.fail(
        new InvalidRecipientError({ accountOrPhone: 'REQUIRED' }),
      );
    }

    const digits = trimmed.replace(/\D/g, '');

    if (digits.length !== DIGITS_LENGTH) {
      return Result.fail(
        new InvalidRecipientError({ accountOrPhone: 'INVALID' }),
      );
    }

    return Result.ok(new AccountOrPhone(digits));
  }
}
