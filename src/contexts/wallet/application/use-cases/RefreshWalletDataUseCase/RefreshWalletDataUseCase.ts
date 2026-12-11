import type { Result } from '@shared/domain';
import type { IWalletRepository } from '@contexts/wallet/domain/repositories/IWalletRepository/IWalletRepository';
import type { Wallet } from '@contexts/wallet/domain/entities/Wallet/Wallet';

export class RefreshWalletDataUseCase {
  constructor(private readonly repository: IWalletRepository) {}

  execute(userId?: string): Promise<Result<Wallet>> {
    return this.repository.getWallet(userId);
  }
}
