import { useWalletStore } from '@contexts/wallet/presentation/store';

export const useWalletReset = (): (() => void) =>
  useWalletStore(state => state.reset);
