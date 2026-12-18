import { renderHook } from '@testing-library/react-native';
import { useWallet } from './useWallet';
import { useAuthSession } from '@contexts/authentication';
import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

jest.mock('@core/di/providers/WalletProvider/WalletProvider', () => ({
  useWalletStore: jest.fn(),
}));
jest.mock('@contexts/authentication', () => ({
  useAuthSession: jest.fn(),
}));

describe('useWallet', () => {
  const mockFetchTransactions = jest.fn();
  const mockRefreshWalletData = jest.fn();
  const mockClearTransactionsError = jest.fn();

  const givenStore = (overrides: Record<string, unknown> = {}) => {
    const state = {
      transactions: [],
      isTransactionsLoading: false,
      isRefreshing: false,
      transactionsError: null,
      fetchTransactions: mockFetchTransactions,
      refreshWalletData: mockRefreshWalletData,
      clearTransactionsError: mockClearTransactionsError,
      ...overrides,
    };
    (useWalletStore as unknown as jest.Mock).mockImplementation(selector =>
      selector(state),
    );
  };

  const transaction = {
    id: '1',
    amount: 100,
    date: '2026-01-01T00:00:00.000Z',
    description: 'Test',
    type: 'in' as const,
    status: 'completed' as const,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuthSession as unknown as jest.Mock).mockReturnValue({
      user: { id: '1' },
      isAuthenticated: true,
    });
    givenStore();
  });

  it('should return movements state from store', () => {
    givenStore({ transactions: [transaction], isRefreshing: true });

    const { result } = renderHook(() => useWallet());

    expect(result.current.transactions).toEqual([transaction]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isRefreshing).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it('should call refreshWalletData with the session user id when handleRefresh is called', () => {
    const { result } = renderHook(() => useWallet());

    result.current.handleRefresh();

    expect(mockRefreshWalletData).toHaveBeenCalledTimes(1);
    expect(mockRefreshWalletData).toHaveBeenCalledWith('1');
  });

  it('should clear the movements error and fetch movements with the session user id when handleRetry is called', () => {
    const { result } = renderHook(() => useWallet());

    result.current.handleRetry();

    expect(mockClearTransactionsError).toHaveBeenCalledTimes(1);
    expect(mockFetchTransactions).toHaveBeenCalledTimes(1);
    expect(mockFetchTransactions).toHaveBeenCalledWith('1');
  });

  describe('status', () => {
    it('reports loading while the movements are being fetched', () => {
      givenStore({ isTransactionsLoading: true });

      const { result } = renderHook(() => useWallet());

      expect(result.current.status).toBe('loading');
    });

    it('reports error when the last movements request failed', () => {
      givenStore({
        transactionsError: 'Error al cargar datos',
        transactions: [transaction],
      });

      const { result } = renderHook(() => useWallet());

      expect(result.current.status).toBe('error');
    });

    it('reports empty when there are no transactions', () => {
      const { result } = renderHook(() => useWallet());

      expect(result.current.status).toBe('empty');
    });

    it('reports success when there are transactions', () => {
      givenStore({ transactions: [transaction] });

      const { result } = renderHook(() => useWallet());

      expect(result.current.status).toBe('success');
    });
  });
});
