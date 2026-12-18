import type { Result } from '@shared/domain';
import type { IWalletRepository } from '@contexts/wallet/domain/repositories/IWalletRepository/IWalletRepository';
import type { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';

export class FetchTransactionsUseCase {
  constructor(private readonly repository: IWalletRepository) {}

  execute(userId?: string): Promise<Result<Transaction[]>> {
    return this.repository.getTransactions(userId);
  }
}
