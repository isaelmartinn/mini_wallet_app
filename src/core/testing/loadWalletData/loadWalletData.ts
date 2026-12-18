import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';
import { advanceTimers } from '@core/testing/advanceTimers/advanceTimers';
import { MOCK_USERS } from '@shared/infrastructure';

const WALLET_MAX_DELAY_MS = 1500;

export const loadWalletData = async (): Promise<void> => {
  const [user] = MOCK_USERS;

  useWalletStore.getState().fetchBalance(user.id);
  useWalletStore.getState().fetchTransactions(user.id);
  await advanceTimers(WALLET_MAX_DELAY_MS);
};
