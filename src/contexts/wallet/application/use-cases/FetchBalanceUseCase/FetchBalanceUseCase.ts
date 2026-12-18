import type { Money, Result } from '@shared/domain';
import type { IWalletRepository } from '@contexts/wallet/domain/repositories/IWalletRepository/IWalletRepository';

export class FetchBalanceUseCase {
  constructor(private readonly repository: IWalletRepository) {}

  execute(userId?: string): Promise<Result<Money>> {
    return this.repository.getBalance(userId);
  }
}
