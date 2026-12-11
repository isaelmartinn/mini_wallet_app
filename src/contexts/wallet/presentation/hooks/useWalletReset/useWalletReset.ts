import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

export const useWalletReset = (): (() => void) =>
  useWalletStore(state => state.reset);
