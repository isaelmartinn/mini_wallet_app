import { Result } from '@shared/domain';
import type { Money } from '@shared/domain';
import { InsufficientBalanceError } from '@contexts/wallet/domain/errors/InsufficientBalanceError/InsufficientBalanceError';
import type { Transaction } from '../Transaction/Transaction';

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

  debit(amount: Money): Result<Wallet> {
    return this.balance
      .subtract(amount)
      .flatMap(balance =>
        balance.cents < 0
          ? Result.fail<Wallet>(new InsufficientBalanceError())
          : Result.ok(new Wallet(balance, this.transactions)),
      );
  }
}
