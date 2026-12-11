import { useEffect } from 'react';
import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

export const useLoadWalletData = (): void => {
  const fetchWalletData = useWalletStore(state => state.fetchWalletData);

  useEffect(() => {
    fetchWalletData();
  }, [fetchWalletData]);
};
