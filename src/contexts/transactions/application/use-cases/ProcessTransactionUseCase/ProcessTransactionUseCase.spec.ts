import assert from 'node:assert/strict';
import { Before, Given, Then, When } from '@cucumber/cucumber';
import { MXN, Money, Result } from '@shared/domain';
import { AccountOrPhone } from '@contexts/transactions/domain/value-objects/AccountOrPhone/AccountOrPhone';
import { InMemoryWalletGateway } from '@contexts/transactions/infrastructure/gateways/InMemoryWalletGateway/InMemoryWalletGateway';
import { InsufficientBalanceError } from '@contexts/transactions/domain/errors/InsufficientBalanceError/InsufficientBalanceError';
import { Recipient } from '@contexts/transactions/domain/value-objects/Recipient/Recipient';
import { RecipientName } from '@contexts/transactions/domain/value-objects/RecipientName/RecipientName';
import { RecipientRequiredError } from '@contexts/transactions/domain/errors/RecipientRequiredError/RecipientRequiredError';
import { TransactionDraft } from '@contexts/transactions/domain/entities/TransactionDraft/TransactionDraft';
import { type TransactionReceipt } from '@contexts/transactions/domain/entities/TransactionReceipt/TransactionReceipt';
import {
  TransactionErrorType,
  TransactionFailedError,
} from '@contexts/transactions/domain/errors/TransactionFailedError/TransactionFailedError';
import { TransactionValidationService } from '@contexts/transactions/domain/services/TransactionValidationService/TransactionValidationService';
import { type ITransactionsRepository } from '@contexts/transactions/domain/repositories/ITransactionsRepository/ITransactionsRepository';
import { ProcessTransactionUseCase } from './ProcessTransactionUseCase';

class ScriptedTransactionsRepository implements ITransactionsRepository {
  readonly sent: Money[] = [];
  outcome: Result<TransactionReceipt> = Result.ok({
    transactionId: 'TXN-DEFAULT',
  });

  async sendMoney(amount: Money): Promise<Result<TransactionReceipt>> {
    this.sent.push(amount);
    return this.outcome;
  }
}

let wallet: InMemoryWalletGateway;
let bank: ScriptedTransactionsRepository;
let result: Result<TransactionReceipt> | undefined;

const pesos = (value: number): Money =>
  Money.fromCents(value * 100, MXN).getOrThrow();

const toErrorType = (text: string): TransactionErrorType => {
  const match = Object.values(TransactionErrorType).find(type => type === text);
  assert.ok(match, `Unknown transaction error type: ${text}`);
  return match;
};

const send = async (draft: TransactionDraft): Promise<void> => {
  const useCase = new ProcessTransactionUseCase(
    bank,
    wallet,
    new TransactionValidationService(),
  );
  result = await useCase.execute(draft);
};

const recipientNamed = (name: string): Recipient =>
  new Recipient(
    RecipientName.create(name).getOrThrow(),
    AccountOrPhone.create('1234567890').getOrThrow(),
  );

Before(() => {
  wallet = new InMemoryWalletGateway(Money.zero(MXN));
  bank = new ScriptedTransactionsRepository();
  result = undefined;
});

Given('the wallet holds {int} pesos', (amount: number) => {
  wallet = new InMemoryWalletGateway(pesos(amount));
});

Given('the bank confirms the transfer with the id {string}', (id: string) => {
  bank.outcome = Result.ok({ transactionId: id });
});

Given('the bank fails the transfer with {string}', (text: string) => {
  bank.outcome = Result.fail(new TransactionFailedError(toErrorType(text)));
});

When(
  'the user sends {int} pesos without a recipient',
  async (amount: number) => {
    await send(new TransactionDraft(pesos(amount), null));
  },
);

When(
  'the user sends {int} pesos to {string}',
  async (amount: number, name: string) => {
    await send(new TransactionDraft(pesos(amount), recipientNamed(name)));
  },
);

Then('the transfer fails because the recipient is required', () => {
  assert.ok(result?.error instanceof RecipientRequiredError);
});

Then('the transfer fails because the balance is insufficient', () => {
  assert.ok(result?.error instanceof InsufficientBalanceError);
});

Then('the transfer succeeds with the receipt {string}', (id: string) => {
  assert.equal(result?.isOk(), true);
  assert.equal(result?.value?.transactionId, id);
});

Then('the transfer fails with the error {string}', (text: string) => {
  assert.ok(result?.error instanceof TransactionFailedError);
  assert.equal(result.error.errorType, toErrorType(text));
});

Then('no transfer reaches the bank', () => {
  assert.equal(bank.sent.length, 0);
});

Then('the wallet is debited {int} pesos once', (amount: number) => {
  assert.equal(wallet.debits.length, 1);
  assert.equal(wallet.debits[0].amount.cents, amount * 100);
});

Then('the wallet is not debited', () => {
  assert.equal(wallet.debits.length, 0);
});
