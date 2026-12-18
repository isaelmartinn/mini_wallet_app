import { create } from 'zustand';
import { type FetchBalanceUseCase } from '@contexts/wallet/application/use-cases/FetchBalanceUseCase/FetchBalanceUseCase';
import { type FetchTransactionsUseCase } from '@contexts/wallet/application/use-cases/FetchTransactionsUseCase/FetchTransactionsUseCase';
import { MXN, Money } from '@shared/domain';
import { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';
import { Wallet } from '@contexts/wallet/domain/entities/Wallet/Wallet';
import { type IWalletStateRepository } from '@contexts/wallet/domain/repositories/IWalletStateRepository/IWalletStateRepository';

export interface WalletState {
  wallet: Wallet;
  balance: number;
  transactions: Transaction[];
  isBalanceLoading: boolean;
  isTransactionsLoading: boolean;
  isRefreshing: boolean;
  balanceError: string | null;
  transactionsError: string | null;
}

export interface WalletActions {
  fetchBalance: (userId?: string) => Promise<void>;
  fetchTransactions: (userId?: string) => Promise<void>;
  refreshWalletData: (userId?: string) => Promise<void>;
  clearBalanceError: () => void;
  clearTransactionsError: () => void;
  reset: () => void;
}

export type WalletStore = WalletState & WalletActions;

export interface WalletStoreDependencies {
  fetchBalanceUseCase: FetchBalanceUseCase;
  fetchTransactionsUseCase: FetchTransactionsUseCase;
}

const EMPTY_WALLET = new Wallet(Money.zero(MXN));

const walletState = (wallet: Wallet) => ({
  wallet,
  balance: wallet.balance.toPesos(),
  transactions: wallet.transactions,
});

const INITIAL_LOAD_STATE = {
  isBalanceLoading: false,
  isTransactionsLoading: false,
  isRefreshing: false,
  balanceError: null,
  transactionsError: null,
};

export const createWalletStore = ({
  fetchBalanceUseCase,
  fetchTransactionsUseCase,
}: WalletStoreDependencies) => {
  return create<WalletStore>()((set, get) => {
    const loadBalance = async (userId?: string): Promise<void> => {
      const result = await fetchBalanceUseCase.execute(userId);

      result
        .onSuccess(balance =>
          set(state =>
            walletState(new Wallet(balance, state.wallet.transactions)),
          ),
        )
        .onFail(error => set({ balanceError: error.message }));
    };

    const loadTransactions = async (userId?: string): Promise<void> => {
      const result = await fetchTransactionsUseCase.execute(userId);

      result
        .onSuccess(transactions =>
          set(state =>
            walletState(new Wallet(state.wallet.balance, transactions)),
          ),
        )
        .onFail(error => set({ transactionsError: error.message }));
    };

    return {
      ...walletState(EMPTY_WALLET),
      ...INITIAL_LOAD_STATE,

      fetchBalance: async userId => {
        if (get().isBalanceLoading || get().isRefreshing) {
          return;
        }

        set({ isBalanceLoading: true, balanceError: null });
        await loadBalance(userId);
        set({ isBalanceLoading: false });
      },

      fetchTransactions: async userId => {
        if (get().isTransactionsLoading || get().isRefreshing) {
          return;
        }

        set({ isTransactionsLoading: true, transactionsError: null });
        await loadTransactions(userId);
        set({ isTransactionsLoading: false });
      },

      refreshWalletData: async userId => {
        if (get().isRefreshing) {
          return;
        }

        set({
          isRefreshing: true,
          balanceError: null,
          transactionsError: null,
        });
        await Promise.all([loadBalance(userId), loadTransactions(userId)]);
        set({ isRefreshing: false });
      },

      clearBalanceError: () => {
        set({ balanceError: null });
      },

      clearTransactionsError: () => {
        set({ transactionsError: null });
      },

      reset: () => {
        set({ ...walletState(EMPTY_WALLET), ...INITIAL_LOAD_STATE });
      },
    };
  });
};

export const createWalletStateRepository = (
  store: ReturnType<typeof createWalletStore>,
): IWalletStateRepository => ({
  getWallet: () => store.getState().wallet,
  saveWallet: wallet => store.setState(walletState(wallet)),
});
