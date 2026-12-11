import type { Result } from '@shared/domain/result';
import type { Money } from '@shared/domain/value-objects';

export interface WalletDebit {
  id: string;
  amount: Money;
  date: string;
  description: string;
  recipientName: string;
}

export interface IWalletGateway {
  getBalance(): Result<Money>;
  recordDebit(debit: WalletDebit): Result<void>;
}
