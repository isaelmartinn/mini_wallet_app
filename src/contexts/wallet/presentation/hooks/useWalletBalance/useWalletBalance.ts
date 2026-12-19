import type { Money } from '@shared/domain';
import { useAuthSession } from '@contexts/authentication';
import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

export interface WalletBalanceState {
  balance: Money;
  error: string | null;
  handleRetry: () => void;
}

export const useWalletBalance = (): WalletBalanceState => {
  const { user } = useAuthSession();
  const balance = useWalletStore(state => state.balance);
  const error = useWalletStore(state => state.balanceError);
  const fetchBalance = useWalletStore(state => state.fetchBalance);
  const clearBalanceError = useWalletStore(state => state.clearBalanceError);

  const handleRetry = () => {
    clearBalanceError();
    fetchBalance(user?.id);
  };

  return { balance, error, handleRetry };
};
