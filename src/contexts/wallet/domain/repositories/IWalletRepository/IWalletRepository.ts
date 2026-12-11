import type { Result } from '@shared/domain';
import type { Wallet } from '@contexts/wallet/domain/entities/Wallet/Wallet';

export interface IWalletRepository {
  getWallet(userId?: string): Promise<Result<Wallet>>;
}
