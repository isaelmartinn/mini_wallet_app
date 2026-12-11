import type { Wallet } from '@contexts/wallet/domain/entities';

export interface IWalletStateRepository {
  getWallet(): Wallet;
  saveWallet(wallet: Wallet): void;
}
