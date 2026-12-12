import { create } from 'zustand';
import { type GetWalletDataUseCase } from '@contexts/wallet/application/use-cases/GetWalletDataUseCase/GetWalletDataUseCase';
import { type RefreshWalletDataUseCase } from '@contexts/wallet/application/use-cases/RefreshWalletDataUseCase/RefreshWalletDataUseCase';
import { MXN, Money } from '@shared/domain';
import { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';
import { Wallet } from '@contexts/wallet/domain/entities/Wallet/Wallet';
import { type IWalletStateRepository } from '@contexts/wallet/domain/repositories/IWalletStateRepository/IWalletStateRepository';

export interface WalletState {
  wallet: Wallet;
  balance: number;
  transactions: Transaction[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
}

export interface WalletActions {
  fetchWalletData: (userId?: string) => Promise<void>;
  refreshWalletData: (userId?: string) => Promise<void>;
  addTransaction: (transaction: Transaction) => void;
  updateBalance: (amount: number) => void;
  clearError: () => void;
  reset: () => void;
}

export type WalletStore = WalletState & WalletActions;

export interface WalletStoreDependencies {
  getWalletDataUseCase: GetWalletDataUseCase;
  refreshWalletDataUseCase: RefreshWalletDataUseCase;
}

const EMPTY_WALLET = new Wallet(Money.zero(MXN));

const walletState = (wallet: Wallet) => ({
  wallet,
  balance: wallet.balance.toPesos(),
  transactions: wallet.transactions,
});

export const createWalletStore = ({
  getWalletDataUseCase,
  refreshWalletDataUseCase,
}: WalletStoreDependencies) => {
  return create<WalletStore>()((set, get) => ({
    ...walletState(EMPTY_WALLET),
    isLoading: false,
    isRefreshing: false,
    error: null,

    fetchWalletData: async userId => {
      if (get().isLoading) {
        return;
      }

      set({ isLoading: true, error: null });

      const result = await getWalletDataUseCase.execute(userId);

      result
        .onSuccess(wallet =>
          set({ ...walletState(wallet), isLoading: false, error: null }),
        )
        .onFail(error => set({ error: error.message, isLoading: false }));
    },

    refreshWalletData: async userId => {
      if (get().isRefreshing) {
        return;
      }

      set({ isRefreshing: true, error: null });

      const result = await refreshWalletDataUseCase.execute(userId);

      result
        .onSuccess(wallet =>
          set({ ...walletState(wallet), isRefreshing: false, error: null }),
        )
        .onFail(error => set({ error: error.message, isRefreshing: false }));
    },

    addTransaction: transaction => {
      set(state => walletState(state.wallet.addTransaction(transaction)));
    },

    updateBalance: amount => {
      Money.fromPesos(amount, MXN)
        .flatMap(money => get().wallet.debit(money))
        .onSuccess(wallet => set(walletState(wallet)))
        .onFail(error => set({ error: error.message }));
    },

    clearError: () => {
      set({ error: null });
    },

    reset: () => {
      set({
        ...walletState(EMPTY_WALLET),
        isLoading: false,
        isRefreshing: false,
        error: null,
      });
    },
  }));
};

export const createWalletStateRepository = (
  store: ReturnType<typeof createWalletStore>,
): IWalletStateRepository => ({
  getWallet: () => store.getState().wallet,
  saveWallet: wallet => store.setState(walletState(wallet)),
});
