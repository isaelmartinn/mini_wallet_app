import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

export const useWalletLoading = (): boolean =>
  useWalletStore(state => state.isBalanceLoading);
