import { Result } from '@shared/domain';
import type { Money } from '@shared/domain';
import {
  type IWalletGateway,
  type WalletDebit,
} from '@contexts/transactions/domain/repositories/IWalletGateway/IWalletGateway';

export class InMemoryWalletGateway implements IWalletGateway {
  readonly debits: WalletDebit[] = [];

  constructor(private readonly balance: Money) {}

  getBalance(): Result<Money> {
    return Result.ok(this.balance);
  }

  async recordDebit(debit: WalletDebit): Promise<Result<void>> {
    this.debits.push(debit);
    return Result.ok(undefined);
  }
}
