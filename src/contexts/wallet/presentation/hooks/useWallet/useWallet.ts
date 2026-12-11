import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

export type WalletStatus = 'loading' | 'error' | 'success' | 'empty';

const getWalletStatus = (
  isLoading: boolean,
  error: string | null,
  transactionCount: number,
): WalletStatus => {
  if (isLoading) {
    return 'loading';
  }

  if (error) {
    return 'error';
  }

  return transactionCount === 0 ? 'empty' : 'success';
};

export const useWallet = () => {
  const {
    balance,
    transactions,
    isLoading,
    isRefreshing,
    error,
    fetchWalletData,
    refreshWalletData,
    clearError,
  } = useWalletStore();

  const handleRefresh = () => {
    refreshWalletData();
  };

  const handleRetry = () => {
    clearError();
    fetchWalletData();
  };

  return {
    balance,
    transactions,
    isLoading,
    isRefreshing,
    error,
    status: getWalletStatus(isLoading, error, transactions.length),
    handleRefresh,
    handleRetry,
  };
};
