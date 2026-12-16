import { createWalletApi, walletApi, type WalletApi } from './walletApi';

const MAX_NETWORK_DELAY_MS = 1500;

const debitTransaction = {
  id: 'TXN-1',
  amount: 100,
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

  const getWalletData = async (userId?: string) => {
    const promise = walletApi.getWalletData(userId);
    jest.advanceTimersByTime(MAX_NETWORK_DELAY_MS);
    return promise;
  };

  const readWallet = async (api: WalletApi, userId: string) => {
    const promise = api.getWalletData(userId);
    jest.advanceTimersByTime(MAX_NETWORK_DELAY_MS);
    return promise;
  };

  it('fails at random when no debug outcome is forced', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.99);
    const api = createWalletApi({ isDebugOutcomeForced: () => false });

    const promise = api.getWalletData('1');
    jest.advanceTimersByTime(MAX_NETWORK_DELAY_MS);
    const response = await promise;

    expect(response.success).toBe(false);
  });

  it('succeeds when a debug outcome is forced, even if the random failure applies', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.99);
    const api = createWalletApi({ isDebugOutcomeForced: () => true });

    const promise = api.getWalletData('1');
    jest.advanceTimersByTime(MAX_NETWORK_DELAY_MS);
    const response = await promise;

    expect(response.success).toBe(true);
    expect(response.balanceInCents).toBe(583501);
  });

  it('returns the balance of the test user with the given id', async () => {
    const response = await getWalletData('1');

    expect(response.success).toBe(true);
    expect(response.balanceInCents).toBe(583501);
  });

  it('fails when the user id does not belong to a test user', async () => {
    const response = await getWalletData('999');

    expect(response).toEqual({
      success: false,
      balanceInCents: 0,
      transactions: [],
      error: 'Error al cargar los datos de la wallet. Intenta de nuevo.',
    });
  });

  it('fails when no user id is provided', async () => {
    const response = await getWalletData(undefined);

    expect(response.success).toBe(false);
    expect(response.balanceInCents).toBe(0);
  });

  describe('recordDebit', () => {
    it('subtracts the debit from the balance and lists it first', async () => {
      const api = createWalletApi({ isDebugOutcomeForced: () => true });

      const recorded = await api.recordDebit({
        userId: '1',
        amountInCents: 10000,
        transaction: debitTransaction,
      });
      const wallet = await readWallet(api, '1');

      expect(recorded.success).toBe(true);
      expect(wallet.balanceInCents).toBe(573501);
      expect(wallet.transactions[0]).toEqual(debitTransaction);
    });

    it('keeps the debit when the wallet is requested again', async () => {
      const api = createWalletApi({ isDebugOutcomeForced: () => true });
      await api.recordDebit({
        userId: '1',
        amountInCents: 10000,
        transaction: debitTransaction,
      });

      await readWallet(api, '1');
      const wallet = await readWallet(api, '1');

      expect(wallet.balanceInCents).toBe(573501);
      expect(wallet.transactions[0].id).toBe('TXN-1');
    });

    it('does not change the wallet of another user', async () => {
      const api = createWalletApi({ isDebugOutcomeForced: () => true });

      await api.recordDebit({
        userId: '1',
        amountInCents: 10000,
        transaction: debitTransaction,
      });
      const otherWallet = await readWallet(api, '2');

      expect(otherWallet.balanceInCents).toBe(1250000);
      expect(otherWallet.transactions.map(t => t.id)).not.toContain('TXN-1');
    });

    it('rejects a debit larger than the balance and keeps the wallet', async () => {
      const api = createWalletApi({ isDebugOutcomeForced: () => true });

      const recorded = await api.recordDebit({
        userId: '1',
        amountInCents: 600000000,
        transaction: debitTransaction,
      });
      const wallet = await readWallet(api, '1');

      expect(recorded).toEqual({ success: false, error: 'Saldo insuficiente' });
      expect(wallet.balanceInCents).toBe(583501);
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
