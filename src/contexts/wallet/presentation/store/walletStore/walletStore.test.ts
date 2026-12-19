import { createWalletStore } from './walletStore';
import { FetchBalanceUseCase } from '@contexts/wallet/application/use-cases/FetchBalanceUseCase/FetchBalanceUseCase';
import { FetchTransactionsUseCase } from '@contexts/wallet/application/use-cases/FetchTransactionsUseCase/FetchTransactionsUseCase';
import { MXN, Money } from '@shared/domain';
import { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';
import { Wallet } from '@contexts/wallet/domain/entities/Wallet/Wallet';
import { WalletConnectionError } from '@contexts/wallet/domain/errors/WalletConnectionError/WalletConnectionError';
import { WalletDataUnavailableError } from '@contexts/wallet/domain/errors/WalletDataUnavailableError/WalletDataUnavailableError';
import { type IWalletRepository } from '@contexts/wallet/domain/repositories/IWalletRepository/IWalletRepository';
import { Result } from '@shared/domain';

const transaction = (id: string): Transaction =>
  new Transaction(
    id,
    pesos(100),
    '2026-01-01T00:00:00.000Z',
    'Test',
    'in',
    'completed',
  );

const pesos = (value: number): Money =>
  Money.fromDecimalString(String(value), MXN).getOrThrow();

const walletWith = (value: number, transactions: Transaction[] = []): Wallet =>
  new Wallet(pesos(value), transactions);

type WalletStoreApi = ReturnType<typeof createWalletStore>;

const seedWallet = (store: WalletStoreApi, wallet: Wallet): void => {
  store.setState({
    wallet,
    balance: wallet.balance,
    transactions: wallet.transactions,
  });
};

describe('walletStore', () => {
  let repository: jest.Mocked<IWalletRepository>;

  const buildStore = () =>
    createWalletStore({
      fetchBalanceUseCase: new FetchBalanceUseCase(repository),
      fetchTransactionsUseCase: new FetchTransactionsUseCase(repository),
    });

  beforeEach(() => {
    repository = {
      getBalance: jest.fn(),
      getTransactions: jest.fn(),
      recordDebit: jest.fn(),
    };
  });

  describe('fetchBalance', () => {
    it('loads the balance in pesos and keeps the movements', async () => {
      repository.getBalance.mockResolvedValue(Result.ok(pesos(5000)));
      const store = buildStore();
      seedWallet(store, walletWith(0, [transaction('1')]));

      await store.getState().fetchBalance();

      expect(store.getState().balance.toPesos()).toBe(5000);
      expect(store.getState().transactions).toHaveLength(1);
      expect(store.getState().isBalanceLoading).toBe(false);
      expect(store.getState().balanceError).toBeNull();
    });

    it('fetches with the given user id', async () => {
      repository.getBalance.mockResolvedValue(Result.ok(pesos(0)));
      const store = buildStore();

      await store.getState().fetchBalance('1');

      expect(repository.getBalance).toHaveBeenCalledWith('1');
    });

    it('fetches without a user id when none is given', async () => {
      repository.getBalance.mockResolvedValue(Result.ok(pesos(0)));
      const store = buildStore();

      await store.getState().fetchBalance();

      expect(repository.getBalance).toHaveBeenCalledWith(undefined);
    });

    it('stores the api error message in the balance error only', async () => {
      repository.getBalance.mockResolvedValue(
        Result.fail(new WalletDataUnavailableError('API Error')),
      );
      const store = buildStore();

      await store.getState().fetchBalance();

      expect(store.getState().balanceError).toBe('API Error');
      expect(store.getState().transactionsError).toBeNull();
      expect(store.getState().isBalanceLoading).toBe(false);
    });

    it('stores the connection error message when the request fails', async () => {
      repository.getBalance.mockResolvedValue(
        Result.fail(new WalletConnectionError()),
      );
      const store = buildStore();

      await store.getState().fetchBalance();

      expect(store.getState().balanceError).toBe(
        'Error de conexión. Intenta de nuevo.',
      );
      expect(store.getState().isBalanceLoading).toBe(false);
    });

    it('does not fetch while a balance fetch is already in progress', async () => {
      const store = buildStore();
      store.setState({ isBalanceLoading: true });

      await store.getState().fetchBalance();

      expect(repository.getBalance).not.toHaveBeenCalled();
    });

    it('does not fetch while a refresh is in progress', async () => {
      const store = buildStore();
      store.setState({ isRefreshing: true });

      await store.getState().fetchBalance();

      expect(repository.getBalance).not.toHaveBeenCalled();
    });
  });

  describe('fetchTransactions', () => {
    it('loads the movements and keeps the balance', async () => {
      repository.getTransactions.mockResolvedValue(
        Result.ok([transaction('1')]),
      );
      const store = buildStore();
      seedWallet(store, walletWith(5000));

      await store.getState().fetchTransactions();

      expect(store.getState().transactions).toHaveLength(1);
      expect(store.getState().balance.toPesos()).toBe(5000);
      expect(store.getState().isTransactionsLoading).toBe(false);
      expect(store.getState().transactionsError).toBeNull();
    });

    it('fetches with the given user id', async () => {
      repository.getTransactions.mockResolvedValue(Result.ok([]));
      const store = buildStore();

      await store.getState().fetchTransactions('1');

      expect(repository.getTransactions).toHaveBeenCalledWith('1');
    });

    it('stores the error in the movements error only', async () => {
      repository.getTransactions.mockResolvedValue(
        Result.fail(new WalletDataUnavailableError('API Error')),
      );
      const store = buildStore();

      await store.getState().fetchTransactions();

      expect(store.getState().transactionsError).toBe('API Error');
      expect(store.getState().balanceError).toBeNull();
      expect(store.getState().isTransactionsLoading).toBe(false);
    });

    it('does not fetch while a movements fetch is already in progress', async () => {
      const store = buildStore();
      store.setState({ isTransactionsLoading: true });

      await store.getState().fetchTransactions();

      expect(repository.getTransactions).not.toHaveBeenCalled();
    });

    it('does not fetch while a refresh is in progress', async () => {
      const store = buildStore();
      store.setState({ isRefreshing: true });

      await store.getState().fetchTransactions();

      expect(repository.getTransactions).not.toHaveBeenCalled();
    });
  });

  describe('refreshWalletData', () => {
    it('refreshes the balance and the movements and clears the refreshing flag', async () => {
      repository.getBalance.mockResolvedValue(Result.ok(pesos(6000)));
      repository.getTransactions.mockResolvedValue(
        Result.ok([transaction('1')]),
      );
      const store = buildStore();

      await store.getState().refreshWalletData();

      expect(store.getState().balance.toPesos()).toBe(6000);
      expect(store.getState().transactions).toHaveLength(1);
      expect(store.getState().isRefreshing).toBe(false);
      expect(store.getState().balanceError).toBeNull();
      expect(store.getState().transactionsError).toBeNull();
    });

    it('refreshes with the given user id', async () => {
      repository.getBalance.mockResolvedValue(Result.ok(pesos(6000)));
      repository.getTransactions.mockResolvedValue(Result.ok([]));
      const store = buildStore();

      await store.getState().refreshWalletData('1');

      expect(repository.getBalance).toHaveBeenCalledWith('1');
      expect(repository.getTransactions).toHaveBeenCalledWith('1');
    });

    it('stores each failure in its own error', async () => {
      repository.getBalance.mockResolvedValue(
        Result.fail(new WalletConnectionError()),
      );
      repository.getTransactions.mockResolvedValue(
        Result.fail(new WalletDataUnavailableError('API Error')),
      );
      const store = buildStore();

      await store.getState().refreshWalletData();

      expect(store.getState().balanceError).toBe(
        'Error de conexión. Intenta de nuevo.',
      );
      expect(store.getState().transactionsError).toBe('API Error');
      expect(store.getState().isRefreshing).toBe(false);
    });

    it('does not refresh while a refresh is already in progress', async () => {
      const store = buildStore();
      store.setState({ isRefreshing: true });

      await store.getState().refreshWalletData();

      expect(repository.getBalance).not.toHaveBeenCalled();
      expect(repository.getTransactions).not.toHaveBeenCalled();
    });
  });

  describe('clearBalanceError', () => {
    it('removes the balance error only', () => {
      const store = buildStore();
      store.setState({
        balanceError: 'Balance error',
        transactionsError: 'Tx',
      });

      store.getState().clearBalanceError();

      expect(store.getState().balanceError).toBeNull();
      expect(store.getState().transactionsError).toBe('Tx');
    });
  });

  describe('clearTransactionsError', () => {
    it('removes the movements error only', () => {
      const store = buildStore();
      store.setState({
        balanceError: 'Balance error',
        transactionsError: 'Tx',
      });

      store.getState().clearTransactionsError();

      expect(store.getState().transactionsError).toBeNull();
      expect(store.getState().balanceError).toBe('Balance error');
    });
  });

  describe('reset', () => {
    it('restores the initial state', () => {
      const store = buildStore();
      store.setState({
        balance: pesos(5000),
        transactions: [transaction('1')],
        isBalanceLoading: true,
        isTransactionsLoading: true,
        isRefreshing: true,
        balanceError: 'Balance error',
        transactionsError: 'Tx error',
      });

      store.getState().reset();

      expect(store.getState().balance.toPesos()).toBe(0);
      expect(store.getState().transactions).toEqual([]);
      expect(store.getState().isBalanceLoading).toBe(false);
      expect(store.getState().isTransactionsLoading).toBe(false);
      expect(store.getState().isRefreshing).toBe(false);
      expect(store.getState().balanceError).toBeNull();
      expect(store.getState().transactionsError).toBeNull();
    });
  });
});
