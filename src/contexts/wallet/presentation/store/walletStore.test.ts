import { createWalletStore } from './walletStore';
import { GetCurrentUserUseCase } from '@contexts/authentication';
import { User } from '@contexts/authentication/domain';
import {
  GetWalletDataUseCase,
  RefreshWalletDataUseCase,
} from '@contexts/wallet/application';
import { MXN, Money } from '@shared/domain/value-objects';
import {
  Transaction,
  Wallet,
  WalletConnectionError,
  WalletDataUnavailableError,
  type IWalletRepository,
} from '@contexts/wallet/domain';
import { Result } from '@shared/domain/result';

const juan = new User('1', 'Juan Pérez', 583501, 'juan@example.com');

const transaction = (id: string): Transaction =>
  new Transaction(
    id,
    100,
    '2026-01-01T00:00:00.000Z',
    'Test',
    'in',
    'completed',
  );

const walletWith = (pesos: number, transactions: Transaction[] = []): Wallet =>
  new Wallet(Money.fromPesos(pesos, MXN).getOrThrow(), transactions);

type WalletStoreApi = ReturnType<typeof createWalletStore>;

const seedWallet = (store: WalletStoreApi, wallet: Wallet): void => {
  store.setState({
    wallet,
    balance: wallet.balance.toPesos(),
    transactions: wallet.transactions,
  });
};

describe('walletStore', () => {
  let repository: jest.Mocked<IWalletRepository>;
  let session: Result<User | null>;

  const buildStore = () =>
    createWalletStore({
      getWalletDataUseCase: new GetWalletDataUseCase(repository),
      refreshWalletDataUseCase: new RefreshWalletDataUseCase(repository),
      getCurrentUserUseCase: new GetCurrentUserUseCase({
        getCurrentUser: jest.fn().mockResolvedValue(session),
      }),
    });

  beforeEach(() => {
    repository = { getWallet: jest.fn() };
    session = Result.ok(juan);
  });

  describe('fetchWalletData', () => {
    it('loads the balance in pesos and the transactions', async () => {
      repository.getWallet.mockResolvedValue(
        Result.ok(walletWith(5000, [transaction('1')])),
      );
      const store = buildStore();

      await store.getState().fetchWalletData();

      expect(store.getState().balance).toBe(5000);
      expect(store.getState().transactions).toHaveLength(1);
      expect(store.getState().isLoading).toBe(false);
      expect(store.getState().error).toBeNull();
    });

    it('fetches with the id of the current user', async () => {
      repository.getWallet.mockResolvedValue(Result.ok(walletWith(0)));
      const store = buildStore();

      await store.getState().fetchWalletData();

      expect(repository.getWallet).toHaveBeenCalledWith('1');
    });

    it('fetches without a user id when there is no session', async () => {
      session = Result.ok(null);
      repository.getWallet.mockResolvedValue(Result.ok(walletWith(0)));
      const store = buildStore();

      await store.getState().fetchWalletData();

      expect(repository.getWallet).toHaveBeenCalledWith(undefined);
    });

    it('stores the api error message', async () => {
      repository.getWallet.mockResolvedValue(
        Result.fail(new WalletDataUnavailableError('API Error')),
      );
      const store = buildStore();

      await store.getState().fetchWalletData();

      expect(store.getState().error).toBe('API Error');
      expect(store.getState().isLoading).toBe(false);
    });

    it('stores the connection error message when the request fails', async () => {
      repository.getWallet.mockResolvedValue(
        Result.fail(new WalletConnectionError()),
      );
      const store = buildStore();

      await store.getState().fetchWalletData();

      expect(store.getState().error).toBe(
        'Error de conexión. Intenta de nuevo.',
      );
      expect(store.getState().isLoading).toBe(false);
    });

    it('does not fetch while a fetch is already in progress', async () => {
      const store = buildStore();
      store.setState({ isLoading: true });

      await store.getState().fetchWalletData();

      expect(repository.getWallet).not.toHaveBeenCalled();
    });
  });

  describe('refreshWalletData', () => {
    it('refreshes the balance and clears the refreshing flag', async () => {
      repository.getWallet.mockResolvedValue(Result.ok(walletWith(6000)));
      const store = buildStore();

      await store.getState().refreshWalletData();

      expect(store.getState().balance).toBe(6000);
      expect(store.getState().isRefreshing).toBe(false);
      expect(store.getState().error).toBeNull();
    });

    it('stores the error when the refresh fails', async () => {
      repository.getWallet.mockResolvedValue(
        Result.fail(new WalletConnectionError()),
      );
      const store = buildStore();

      await store.getState().refreshWalletData();

      expect(store.getState().error).toBe(
        'Error de conexión. Intenta de nuevo.',
      );
      expect(store.getState().isRefreshing).toBe(false);
    });

    it('does not refresh while a refresh is already in progress', async () => {
      const store = buildStore();
      store.setState({ isRefreshing: true });

      await store.getState().refreshWalletData();

      expect(repository.getWallet).not.toHaveBeenCalled();
    });
  });

  describe('addTransaction', () => {
    it('adds a new transaction at the top of the list', () => {
      const store = buildStore();
      seedWallet(store, walletWith(0, [transaction('1')]));

      store.getState().addTransaction(transaction('2'));

      expect(store.getState().transactions.map(t => t.id)).toEqual(['2', '1']);
    });

    it('ignores a transaction that is already in the list', () => {
      const store = buildStore();
      seedWallet(store, walletWith(0, [transaction('1')]));

      store.getState().addTransaction(transaction('1'));

      expect(store.getState().transactions).toHaveLength(1);
    });
  });

  describe('updateBalance', () => {
    it('subtracts the amount in pesos from the balance', () => {
      const store = buildStore();
      seedWallet(store, walletWith(5835.01));

      store.getState().updateBalance(100);

      expect(store.getState().balance).toBe(5735.01);
    });

    it('keeps the balance and sets the error when the amount exceeds it', () => {
      const store = buildStore();
      seedWallet(store, walletWith(100));

      store.getState().updateBalance(500);

      expect(store.getState().balance).toBe(100);
      expect(store.getState().error).toBe(
        'El monto supera el saldo disponible',
      );
    });
  });

  describe('clearError', () => {
    it('removes the current error', () => {
      const store = buildStore();
      store.setState({ error: 'Test error' });

      store.getState().clearError();

      expect(store.getState().error).toBeNull();
    });
  });

  describe('reset', () => {
    it('restores the initial state', () => {
      const store = buildStore();
      store.setState({
        balance: 5000,
        transactions: [transaction('1')],
        isLoading: true,
        isRefreshing: true,
        error: 'Test error',
      });

      store.getState().reset();

      expect(store.getState().balance).toBe(0);
      expect(store.getState().transactions).toEqual([]);
      expect(store.getState().isLoading).toBe(false);
      expect(store.getState().isRefreshing).toBe(false);
      expect(store.getState().error).toBeNull();
    });
  });
});
