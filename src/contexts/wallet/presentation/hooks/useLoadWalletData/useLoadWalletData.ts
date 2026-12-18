import { useEffect } from 'react';
import { useAuthSession } from '@contexts/authentication';
import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

export const useLoadWalletData = (): void => {
  const { user } = useAuthSession();
  const fetchBalance = useWalletStore(state => state.fetchBalance);
  const fetchTransactions = useWalletStore(state => state.fetchTransactions);
  const userId = user?.id;

  useEffect(() => {
    if (userId) {
      fetchBalance(userId);
      fetchTransactions(userId);
    }
  }, [fetchBalance, fetchTransactions, userId]);
};
