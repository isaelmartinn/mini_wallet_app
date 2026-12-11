import { Result } from '@shared/domain';
import { DomainError } from '@shared/domain';
import type { Money } from '@shared/domain';
import { InsufficientBalanceError } from '@contexts/transactions/domain/errors/InsufficientBalanceError/InsufficientBalanceError';
import { InvalidAmountError } from '@contexts/transactions/domain/errors/InvalidAmountError/InvalidAmountError';
import {
  InvalidRecipientError,
  type RecipientFieldErrors,
} from '@contexts/transactions/domain/errors/InvalidRecipientError/InvalidRecipientError';
import { AccountOrPhone } from '@contexts/transactions/domain/value-objects/AccountOrPhone/AccountOrPhone';
import { Recipient } from '@contexts/transactions/domain/value-objects/Recipient/Recipient';
import { RecipientName } from '@contexts/transactions/domain/value-objects/RecipientName/RecipientName';

const fieldErrorsOf = (error?: DomainError): RecipientFieldErrors =>
  error instanceof InvalidRecipientError ? error.fields : {};

export class TransactionValidationService {
  validateAmount(amount: Money, balance: Money): Result<Money> {
    if (!amount.isPositive()) {
      return Result.fail(new InvalidAmountError());
    }

    return amount
      .exceeds(balance)
      .flatMap(exceeds =>
        exceeds
          ? Result.fail<Money>(new InsufficientBalanceError())
          : Result.ok(amount),
      );
  }

  validateRecipient(name: string, accountOrPhone: string): Result<Recipient> {
    const nameResult = RecipientName.create(name);
    const accountResult = AccountOrPhone.create(accountOrPhone);

    if (nameResult.isOk() && accountResult.isOk()) {
      return Result.ok(new Recipient(nameResult.value!, accountResult.value!));
    }

    return Result.fail(
      new InvalidRecipientError({
        ...fieldErrorsOf(nameResult.error),
        ...fieldErrorsOf(accountResult.error),
      }),
    );
  }
}
