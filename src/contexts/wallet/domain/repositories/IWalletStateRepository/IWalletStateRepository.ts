import type { Wallet } from '@contexts/wallet/domain/entities/Wallet/Wallet';

export interface IWalletStateRepository {
  getWallet(): Wallet;
  saveWallet(wallet: Wallet): void;
}
