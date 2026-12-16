import type { Result } from '@shared/domain';
import type { Money } from '@shared/domain';

export interface WalletDebit {
  id: string;
  amount: Money;
  date: string;
  description: string;
  recipientName: string;
}

export interface IWalletGateway {
  getBalance(): Result<Money>;
  recordDebit(debit: WalletDebit): Promise<Result<void>>;
}
