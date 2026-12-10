import { useWalletStore } from '@contexts/wallet/presentation/store';

export const useWalletBalance = (): number =>
  useWalletStore(state => state.balance);
