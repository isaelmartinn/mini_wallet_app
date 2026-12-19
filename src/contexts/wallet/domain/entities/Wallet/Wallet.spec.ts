import assert from 'node:assert/strict';
import { Before, Given, Then, When } from '@cucumber/cucumber';
import { MXN, Money, type Result } from '@shared/domain';
import { InsufficientBalanceError } from '@contexts/wallet/domain/errors/InsufficientBalanceError/InsufficientBalanceError';
import { Transaction } from '../Transaction/Transaction';
import { Wallet } from './Wallet';

const pesos = (value: number): Money =>
  Money.fromCents(value * 100, MXN).getOrThrow();

const transaction = (id: string): Transaction =>
  new Transaction(
    id,
    pesos(100),
    '2026-01-01T00:00:00.000Z',
    'Pago recibido',
    'in',
    'completed',
  );

let wallet: Wallet;
let debitResult: Result<Wallet> | undefined;

Before(() => {
  wallet = new Wallet(pesos(0));
  debitResult = undefined;
});

Given('a wallet with a balance of {int} pesos', (amount: number) => {
  wallet = new Wallet(pesos(amount));
});

Given('a wallet that already has the transaction {string}', (id: string) => {
  wallet = new Wallet(pesos(500), [transaction(id)]);
});

When('{int} pesos are debited from the wallet', (amount: number) => {
  debitResult = wallet.debit(pesos(amount));
  if (debitResult.isOk()) {
    wallet = debitResult.getOrThrow();
  }
});

When('the transaction {string} is added to the wallet', (id: string) => {
  wallet = wallet.addTransaction(transaction(id));
});

Then('the wallet balance is {int} pesos', (amount: number) => {
  assert.equal(wallet.balance.cents, amount * 100);
});

Then('the debit is rejected because the balance is insufficient', () => {
  assert.ok(debitResult?.error instanceof InsufficientBalanceError);
});

Then('the wallet transactions are {string}', (text: string) => {
  assert.deepEqual(
    wallet.transactions.map(t => t.id),
    text.split(', '),
  );
});
