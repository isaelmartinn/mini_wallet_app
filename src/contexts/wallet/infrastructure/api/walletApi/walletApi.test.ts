import { createWalletApi, walletApi, type WalletApi } from './walletApi';

const MAX_NETWORK_DELAY_MS = 1500;

const debitTransaction = {
  id: 'TXN-1',
  amountInCents: 10000,
  date: '2026-01-01T00:00:00.000Z',
  description: 'Transferencia a Ana López',
  type: 'out' as const,
  status: 'completed' as const,
  recipient: 'Ana López',
};

describe('walletApi', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Math, 'random').mockReturnValue(0);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  const request = async <T>(promiseFactory: () => Promise<T>): Promise<T> => {
    const promise = promiseFactory();
    jest.advanceTimersByTime(MAX_NETWORK_DELAY_MS);
    return promise;
  };

  const getBalance = (api: WalletApi = walletApi, userId?: string) =>
    request(() => api.getBalance(userId));

  const getTransactions = (api: WalletApi = walletApi, userId?: string) =>
    request(() => api.getTransactions(userId));

  describe('getBalance', () => {
    it('fails at random when no debug outcome is forced', async () => {
      jest.spyOn(Math, 'random').mockReturnValue(0.99);
      const api = createWalletApi({ isDebugOutcomeForced: () => false });

      const response = await getBalance(api, '1');

      expect(response.success).toBe(false);
    });

    it('succeeds when a debug outcome is forced, even if the random failure applies', async () => {
      jest.spyOn(Math, 'random').mockReturnValue(0.99);
      const api = createWalletApi({ isDebugOutcomeForced: () => true });

      const response = await getBalance(api, '1');

      expect(response.success).toBe(true);
      expect(response.balanceInCents).toBe(583501);
    });

    it('returns the balance of the test user with the given id', async () => {
      const response = await getBalance(walletApi, '1');

      expect(response).toEqual({ success: true, balanceInCents: 583501 });
    });

    it('fails when the user id does not belong to a test user', async () => {
      const response = await getBalance(walletApi, '999');

      expect(response).toEqual({
        success: false,
        balanceInCents: 0,
        error: 'Error al cargar los datos de la wallet. Intenta de nuevo.',
      });
    });

    it('fails when no user id is provided', async () => {
      const response = await getBalance(walletApi, undefined);

      expect(response.success).toBe(false);
      expect(response.balanceInCents).toBe(0);
    });
  });

  describe('getTransactions', () => {
    it('fails at random when no debug outcome is forced', async () => {
      jest.spyOn(Math, 'random').mockReturnValue(0.99);
      const api = createWalletApi({ isDebugOutcomeForced: () => false });

      const response = await getTransactions(api, '1');

      expect(response.success).toBe(false);
      expect(response.transactions).toEqual([]);
    });

    it('succeeds when a debug outcome is forced, even if the random failure applies', async () => {
      jest.spyOn(Math, 'random').mockReturnValue(0.99);
      const api = createWalletApi({ isDebugOutcomeForced: () => true });

      const response = await getTransactions(api, '1');

      expect(response.success).toBe(true);
      expect(response.transactions.length).toBeGreaterThan(0);
    });

    it('returns the movements of the test user with the given id', async () => {
      const response = await getTransactions(walletApi, '1');

      expect(response.success).toBe(true);
      expect(response.transactions[0].id).toBe('1');
    });

    it('fails when the user id does not belong to a test user', async () => {
      const response = await getTransactions(walletApi, '999');

      expect(response).toEqual({
        success: false,
        transactions: [],
        error: 'Error al cargar los datos de la wallet. Intenta de nuevo.',
      });
    });

    it('fails when no user id is provided', async () => {
      const response = await getTransactions(walletApi, undefined);

      expect(response.success).toBe(false);
      expect(response.transactions).toEqual([]);
    });
  });

  describe('recordDebit', () => {
    it('subtracts the debit from the balance and lists it first', async () => {
      const api = createWalletApi({ isDebugOutcomeForced: () => true });

      const recorded = await api.recordDebit({
        userId: '1',
        amountInCents: 10000,
        transaction: debitTransaction,
      });
      const balance = await getBalance(api, '1');
      const transactions = await getTransactions(api, '1');

      expect(recorded.success).toBe(true);
      expect(balance.balanceInCents).toBe(573501);
      expect(transactions.transactions[0]).toEqual(debitTransaction);
    });

    it('keeps the debit when the wallet is requested again', async () => {
      const api = createWalletApi({ isDebugOutcomeForced: () => true });
      await api.recordDebit({
        userId: '1',
        amountInCents: 10000,
        transaction: debitTransaction,
      });

      await getBalance(api, '1');
      const balance = await getBalance(api, '1');
      const transactions = await getTransactions(api, '1');

      expect(balance.balanceInCents).toBe(573501);
      expect(transactions.transactions[0].id).toBe('TXN-1');
    });

    it('does not change the wallet of another user', async () => {
      const api = createWalletApi({ isDebugOutcomeForced: () => true });

      await api.recordDebit({
        userId: '1',
        amountInCents: 10000,
        transaction: debitTransaction,
      });
      const otherBalance = await getBalance(api, '2');
      const otherTransactions = await getTransactions(api, '2');

      expect(otherBalance.balanceInCents).toBe(2000000);
      expect(otherTransactions.transactions.map(t => t.id)).not.toContain(
        'TXN-1',
      );
    });

    it('rejects a debit larger than the balance and keeps the wallet', async () => {
      const api = createWalletApi({ isDebugOutcomeForced: () => true });

      const recorded = await api.recordDebit({
        userId: '1',
        amountInCents: 600000000,
        transaction: debitTransaction,
      });
      const balance = await getBalance(api, '1');

      expect(recorded).toEqual({ success: false, error: 'Saldo insuficiente' });
      expect(balance.balanceInCents).toBe(583501);
    });

    it('rejects a debit for a user that does not exist', async () => {
      const api = createWalletApi({ isDebugOutcomeForced: () => true });

      const recorded = await api.recordDebit({
        userId: '999',
        amountInCents: 10000,
        transaction: debitTransaction,
      });

      expect(recorded.success).toBe(false);
    });
  });
});
