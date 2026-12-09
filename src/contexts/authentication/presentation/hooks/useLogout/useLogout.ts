import { useCallback } from 'react';
import { useAuthStore } from '@contexts/authentication/presentation/store';
import { useWalletStore } from '@contexts/wallet/presentation/store';
import { useTransactionFlowStore } from '@/store/transactionFlowStore';

export interface UseLogoutReturn {
  logout: () => void;
}

export const useLogout = (): UseLogoutReturn => {
  const authLogout = useAuthStore(state => state.logout);
  const walletReset = useWalletStore(state => state.reset);
  const transactionReset = useTransactionFlowStore(state => state.reset);

  const logout = useCallback(() => {
    walletReset();
    transactionReset();
    authLogout();
  }, [authLogout, walletReset, transactionReset]);

  return { logout };
};
