import { useEffect } from 'react';
import { useAuthSession } from '@contexts/authentication';
import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

export const useLoadWalletData = (): void => {
  const { user } = useAuthSession();
  const fetchWalletData = useWalletStore(state => state.fetchWalletData);
  const userId = user?.id;

  useEffect(() => {
    if (userId) {
      fetchWalletData(userId);
    }
  }, [fetchWalletData, userId]);
};
