import type { Result } from '@shared/domain/result';
import type { IWalletRepository, Wallet } from '@contexts/wallet/domain';

export class RefreshWalletDataUseCase {
  constructor(private readonly repository: IWalletRepository) {}

  execute(userId?: string): Promise<Result<Wallet>> {
    return this.repository.getWallet(userId);
  }
}
