import type { Result } from '@shared/domain';
import type { Money } from '@shared/domain';
import type { Wallet } from '@contexts/wallet/domain/entities/Wallet/Wallet';
import type { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';

export interface WalletDebitRecord {
  userId: string;
  amount: Money;
  transaction: Transaction;
}

export interface IWalletRepository {
  getWallet(userId?: string): Promise<Result<Wallet>>;
  recordDebit(record: WalletDebitRecord): Promise<Result<void>>;
}
