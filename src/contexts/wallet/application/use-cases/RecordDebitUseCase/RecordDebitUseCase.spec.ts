import assert from 'node:assert/strict';
import { Before, Given, Then, When } from '@cucumber/cucumber';
import { MXN, Money, Result } from '@shared/domain';
import { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';
import { Wallet } from '@contexts/wallet/domain/entities/Wallet/Wallet';
import { InsufficientBalanceError } from '@contexts/wallet/domain/errors/InsufficientBalanceError/InsufficientBalanceError';
import { WalletConnectionError } from '@contexts/wallet/domain/errors/WalletConnectionError/WalletConnectionError';
import { type IWalletRepository } from '@contexts/wallet/domain/repositories/IWalletRepository/IWalletRepository';
import { type IWalletStateRepository } from '@contexts/wallet/domain/repositories/IWalletStateRepository/IWalletStateRepository';
import { RecordDebitUseCase } from './RecordDebitUseCase';

class InMemoryWalletState implements IWalletStateRepository {
  constructor(private wallet: Wallet) {}

  getWallet(): Wallet {
    return this.wallet;
  }

  saveWallet(wallet: Wallet): void {
    this.wallet = wallet;
  }
}

class ScriptedWalletRepository implements IWalletRepository {
  calls = 0;
  recordOutcome: Result<void> = Result.ok(undefined);

  async getBalance(): Promise<Result<Money>> {
    return Result.fail<Money>(new WalletConnectionError());
  }

  async getTransactions(): Promise<Result<Transaction[]>> {
    return Result.fail<Transaction[]>(new WalletConnectionError());
  }

  async recordDebit(): Promise<Result<void>> {
    this.calls += 1;
    return this.recordOutcome;
  }
}

let walletState: InMemoryWalletState;
let api: ScriptedWalletRepository;
let result: Result<void> | undefined;

const pesos = (value: number): Money =>
  Money.fromCents(value * 100, MXN).getOrThrow();

Before(() => {
  walletState = new InMemoryWalletState(new Wallet(pesos(0)));
  api = new ScriptedWalletRepository();
  result = undefined;
});

Given('the wallet starts with {int} pesos', (amount: number) => {
  walletState = new InMemoryWalletState(new Wallet(pesos(amount)));
});

Given('the API records debits', () => {
  api.recordOutcome = Result.ok(undefined);
});

Given('the API fails to record debits', () => {
  api.recordOutcome = Result.fail(new WalletConnectionError());
});

When(
  'the user records a debit of {int} pesos with the id {string}',
  async (amount: number, id: string) => {
    const useCase = new RecordDebitUseCase(walletState, api);
    result = await useCase.execute({
      userId: '1',
      id,
      amountInCents: amount * 100,
      date: '2026-01-01T00:00:00.000Z',
      description: 'Transferencia a Juan Pérez',
      recipient: 'Juan Pérez',
    });
  },
);

Then('the recording succeeds', () => {
  assert.equal(result?.isOk(), true);
});

Then('the recording fails because the connection failed', () => {
  assert.ok(result?.error instanceof WalletConnectionError);
});

Then('the recording fails because the balance is insufficient', () => {
  assert.ok(result?.error instanceof InsufficientBalanceError);
});

Then('the API is not called', () => {
  assert.equal(api.calls, 0);
});

Then('the balance of the wallet is {int} pesos', (amount: number) => {
  assert.equal(walletState.getWallet().balance.cents, amount * 100);
});

Then('the wallet history is {string}', (text: string) => {
  const ids = walletState.getWallet().transactions.map(t => t.id);
  assert.deepEqual(ids, text ? text.split(', ') : []);
});
