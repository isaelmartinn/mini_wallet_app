import type { Result } from '@shared/domain/result';
import type { Wallet } from '@contexts/wallet/domain/entities';

export interface IWalletRepository {
  getWallet(userId?: string): Promise<Result<Wallet>>;
}
