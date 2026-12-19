import { MXN, Money } from '@shared/domain';
import { InsufficientBalanceError } from '@contexts/wallet/domain/errors/InsufficientBalanceError/InsufficientBalanceError';
import { Transaction } from '../Transaction/Transaction';
import { Wallet } from './Wallet';

const money = (cents: number): Money =>
  Money.fromCents(cents, MXN).getOrThrow();

const transaction = (id: string): Transaction =>
  new Transaction(
    id,
    money(100),
    '2026-01-01T00:00:00.000Z',
    'Pago recibido',
    'in',
    'completed',
  );

describe('Wallet', () => {
  it('adds a transaction at the top of the list', () => {
    const wallet = new Wallet(money(100000), [transaction('1')]);

    const updated = wallet.addTransaction(transaction('2'));

    expect(updated.transactions.map(t => t.id)).toEqual(['2', '1']);
  });

  it('ignores a transaction whose id is already in the wallet', () => {
    const wallet = new Wallet(money(100000), [transaction('1')]);

    const updated = wallet.addTransaction(transaction('1'));

    expect(updated).toBe(wallet);
    expect(updated.transactions).toHaveLength(1);
  });

  it('debits the balance and returns a new wallet', () => {
    const wallet = new Wallet(money(583501), [transaction('1')]);

    const updated = wallet.debit(money(10000)).getOrThrow();

    expect(updated.balance.cents).toBe(573501);
    expect(updated.transactions).toEqual(wallet.transactions);
    expect(wallet.balance.cents).toBe(583501);
  });

  it('rejects a debit larger than the balance', () => {
    const wallet = new Wallet(money(100), []);

    const result = wallet.debit(money(10000));

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(InsufficientBalanceError);
  });
});
