import type { Result } from '@shared/domain';
import type { Money } from '@shared/domain';
import type { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';

export interface WalletDebitRecord {
  userId: string;
  amount: Money;
  transaction: Transaction;
}

export interface IWalletRepository {
  getBalance(userId?: string): Promise<Result<Money>>;
  getTransactions(userId?: string): Promise<Result<Transaction[]>>;
  recordDebit(record: WalletDebitRecord): Promise<Result<void>>;
}
