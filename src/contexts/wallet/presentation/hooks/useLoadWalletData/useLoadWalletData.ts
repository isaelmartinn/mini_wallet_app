import { useEffect } from 'react';
import { useWalletStore } from '@contexts/wallet/presentation/store';

export const useLoadWalletData = (): void => {
  const fetchWalletData = useWalletStore(state => state.fetchWalletData);

  useEffect(() => {
    fetchWalletData();
  }, [fetchWalletData]);
};
