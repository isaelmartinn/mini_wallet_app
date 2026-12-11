import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

export const useWalletBalance = (): number =>
  useWalletStore(state => state.balance);
