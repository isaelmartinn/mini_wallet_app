import type { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';
import { useAuthSession } from '@contexts/authentication';
import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

export type WalletStatus = 'loading' | 'error' | 'success' | 'empty';

export interface WalletTransactionsState {
  transactions: Transaction[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  status: WalletStatus;
  handleRefresh: () => void;
  handleRetry: () => void;
}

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

export const useWallet = (): WalletTransactionsState => {
  const transactions = useWalletStore(state => state.transactions);
  const isLoading = useWalletStore(state => state.isTransactionsLoading);
  const isRefreshing = useWalletStore(state => state.isRefreshing);
  const error = useWalletStore(state => state.transactionsError);
  const fetchTransactions = useWalletStore(state => state.fetchTransactions);
  const refreshWalletData = useWalletStore(state => state.refreshWalletData);
  const clearTransactionsError = useWalletStore(
    state => state.clearTransactionsError,
  );
  const { user } = useAuthSession();

  const handleRefresh = () => {
    refreshWalletData(user?.id);
  };

  const handleRetry = () => {
    clearTransactionsError();
    fetchTransactions(user?.id);
  };

  return {
    transactions,
    isLoading,
    isRefreshing,
    error,
    status: getWalletStatus(isLoading, error, transactions.length),
    handleRefresh,
    handleRetry,
  };
};
