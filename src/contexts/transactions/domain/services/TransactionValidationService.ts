import { Result } from '@shared/domain/result';
import { DomainError } from '@shared/domain/errors';
import {
  InsufficientBalanceError,
  InvalidAmountError,
  InvalidRecipientError,
  type RecipientFieldErrors,
} from '@contexts/transactions/domain/errors';
import { AccountOrPhone } from '@contexts/transactions/domain/value-objects/AccountOrPhone';
import { Amount } from '@contexts/transactions/domain/value-objects/Amount';
import { Recipient } from '@contexts/transactions/domain/value-objects/Recipient';
import { RecipientName } from '@contexts/transactions/domain/value-objects/RecipientName';

const fieldErrorsOf = (error?: DomainError): RecipientFieldErrors =>
  error instanceof InvalidRecipientError ? error.fields : {};

export class TransactionValidationService {
  validateAmount(amount: Amount, balance: Amount): Result<Amount> {
    if (!amount.isPositive()) {
      return Result.fail(new InvalidAmountError());
    }

    if (amount.exceeds(balance)) {
      return Result.fail(new InsufficientBalanceError());
    }

    return Result.ok(amount);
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
