import { createWalletApi, walletApi } from './walletApi';

const MAX_NETWORK_DELAY_MS = 1500;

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
});
