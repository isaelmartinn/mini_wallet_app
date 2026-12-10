import type { Result } from '@shared/domain/result';
import type { Amount } from '@contexts/transactions/domain/value-objects/Amount';

export interface WalletDebit {
  id: string;
  amount: Amount;
  date: string;
  description: string;
  recipientName: string;
}

export interface IWalletGateway {
  getBalance(): Result<Amount>;
  recordDebit(debit: WalletDebit): Result<void>;
}
