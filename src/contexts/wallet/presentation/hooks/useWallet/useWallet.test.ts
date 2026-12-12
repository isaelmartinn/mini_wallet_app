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
  const mockFetchWalletData = jest.fn();
  const mockRefreshWalletData = jest.fn();
  const mockClearError = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuthSession as unknown as jest.Mock).mockReturnValue({
      user: { id: '1' },
      isAuthenticated: true,
    });
    (useWalletStore as unknown as jest.Mock).mockReturnValue({
      balance: 1000,
      transactions: [],
      isLoading: false,
      isRefreshing: false,
      error: null,
      fetchWalletData: mockFetchWalletData,
      refreshWalletData: mockRefreshWalletData,
      clearError: mockClearError,
    });
  });

  it('should return wallet data from store', () => {
    const { result } = renderHook(() => useWallet());

    expect(result.current.balance).toBe(1000);
    expect(result.current.transactions).toEqual([]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isRefreshing).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should call refreshWalletData with the session user id when handleRefresh is called', () => {
    const { result } = renderHook(() => useWallet());

    result.current.handleRefresh();

    expect(mockRefreshWalletData).toHaveBeenCalledTimes(1);
    expect(mockRefreshWalletData).toHaveBeenCalledWith('1');
  });

  it('should call clearError and fetchWalletData with the session user id when handleRetry is called', () => {
    const { result } = renderHook(() => useWallet());

    result.current.handleRetry();

    expect(mockClearError).toHaveBeenCalledTimes(1);
    expect(mockFetchWalletData).toHaveBeenCalledTimes(1);
    expect(mockFetchWalletData).toHaveBeenCalledWith('1');
  });

  describe('status', () => {
    const transaction = {
      id: '1',
      amount: 100,
      date: '2026-01-01T00:00:00.000Z',
      description: 'Test',
      type: 'in' as const,
      status: 'completed' as const,
    };

    const givenStore = (overrides: Record<string, unknown>) => {
      (useWalletStore as unknown as jest.Mock).mockReturnValue({
        balance: 1000,
        transactions: [],
        isLoading: false,
        isRefreshing: false,
        error: null,
        fetchWalletData: mockFetchWalletData,
        refreshWalletData: mockRefreshWalletData,
        clearError: mockClearError,
        ...overrides,
      });
    };

    it('reports loading while the wallet is being fetched', () => {
      givenStore({ isLoading: true });

      const { result } = renderHook(() => useWallet());

      expect(result.current.status).toBe('loading');
    });

    it('reports error when the last request failed', () => {
      givenStore({
        error: 'Error al cargar datos',
        transactions: [transaction],
      });

      const { result } = renderHook(() => useWallet());

      expect(result.current.status).toBe('error');
    });

    it('reports empty when there are no transactions', () => {
      givenStore({});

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
