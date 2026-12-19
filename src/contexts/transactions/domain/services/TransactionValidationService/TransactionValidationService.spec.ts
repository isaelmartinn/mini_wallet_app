import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { MXN, Money, type Result } from '@shared/domain';
import { AmountLimitExceededError } from '@contexts/transactions/domain/errors/AmountLimitExceededError/AmountLimitExceededError';
import { InsufficientBalanceError } from '@contexts/transactions/domain/errors/InsufficientBalanceError/InsufficientBalanceError';
import { InvalidAmountError } from '@contexts/transactions/domain/errors/InvalidAmountError/InvalidAmountError';
import {
  InvalidRecipientError,
  type RecipientFieldErrors,
} from '@contexts/transactions/domain/errors/InvalidRecipientError/InvalidRecipientError';
import { type Recipient } from '@contexts/transactions/domain/value-objects/Recipient/Recipient';
import { TransactionValidationService } from './TransactionValidationService';

const service = new TransactionValidationService();

let balance: Money = Money.zero(MXN);
let amountResult: Result<Money> | undefined;
let recipientResult: Result<Recipient> | undefined;

Given('a wallet balance of {int} pesos', (pesos: number) => {
  balance = Money.fromCents(pesos * 100, MXN).getOrThrow();
});

When('the user enters an amount of {int} pesos', (pesos: number) => {
  amountResult = service.validateAmount(
    Money.fromCents(pesos * 100, MXN).getOrThrow(),
    balance,
  );
});

When(
  'the user enters the recipient name {string} and account {string}',
  (name: string, account: string) => {
    recipientResult = service.validateRecipient(name, account);
  },
);

Then('the transaction amount is accepted', () => {
  assert.equal(amountResult?.isOk(), true);
});

Then('the transaction is rejected because the amount is invalid', () => {
  assert.ok(amountResult?.error instanceof InvalidAmountError);
});

Then(
  'the transaction is rejected because the amount exceeds the transfer limit',
  () => {
    assert.ok(amountResult?.error instanceof AmountLimitExceededError);
  },
);

Then('the transaction is rejected because the balance is insufficient', () => {
  assert.ok(amountResult?.error instanceof InsufficientBalanceError);
});

const assertRecipientFields = (expected: RecipientFieldErrors): void => {
  const error = recipientResult?.error;
  assert.ok(error instanceof InvalidRecipientError);
  assert.deepEqual(error.fields, expected);
};

Then('the recipient is rejected because the name is required', () => {
  assertRecipientFields({ name: 'REQUIRED' });
});

Then('the recipient is rejected because the account is required', () => {
  assertRecipientFields({ accountOrPhone: 'REQUIRED' });
});

Then('the recipient is rejected because the name is too short', () => {
  assertRecipientFields({ name: 'TOO_SHORT' });
});

Then('the recipient is rejected because the account is invalid', () => {
  assertRecipientFields({ accountOrPhone: 'INVALID' });
});

Then('the recipient is accepted', () => {
  assert.equal(recipientResult?.isOk(), true);
});
