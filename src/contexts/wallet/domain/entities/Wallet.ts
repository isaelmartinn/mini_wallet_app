import type { Money } from '@contexts/wallet/domain/value-objects';
import type { Transaction } from './Transaction';

export class Wallet {
  constructor(
    readonly balance: Money,
    readonly transactions: Transaction[] = [],
  ) {}

  addTransaction(transaction: Transaction): Wallet {
    if (this.transactions.some(t => t.id === transaction.id)) {
      return this;
    }

    return new Wallet(this.balance, [transaction, ...this.transactions]);
  }

  debit(amount: Money): Wallet {
    return new Wallet(this.balance.subtract(amount), this.transactions);
  }
}
