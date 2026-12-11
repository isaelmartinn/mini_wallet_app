import { useCallback } from 'react';
import { useAuthStore } from '@contexts/authentication/presentation/store';
import { useWalletReset } from '@contexts/wallet';
import { useTransactionFlowReset } from '@contexts/transactions';

export interface UseLogoutReturn {
  logout: () => void;
}

export const useLogout = (): UseLogoutReturn => {
  const authLogout = useAuthStore(state => state.logout);
  const walletReset = useWalletReset();
  const transactionReset = useTransactionFlowReset();

  const logout = useCallback(() => {
    walletReset();
    transactionReset();
    authLogout();
  }, [authLogout, walletReset, transactionReset]);

  return { logout };
};
