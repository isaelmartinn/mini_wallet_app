import { renderHook } from '@testing-library/react-native';
import { useWalletBalance } from './useWalletBalance';
import { useAuthSession } from '@contexts/authentication';
import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

jest.mock('@core/di/providers/WalletProvider/WalletProvider');
jest.mock('@contexts/authentication', () => ({
  useAuthSession: jest.fn(),
}));

describe('useWalletBalance', () => {
  const mockFetchBalance = jest.fn();
  const mockClearBalanceError = jest.fn();

  const givenStore = (overrides: Record<string, unknown> = {}) => {
    (useWalletStore as unknown as jest.Mock).mockImplementation(selector =>
      selector({
        balance: 1234.5,
        balanceError: null,
        fetchBalance: mockFetchBalance,
        clearBalanceError: mockClearBalanceError,
        ...overrides,
      }),
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuthSession as unknown as jest.Mock).mockReturnValue({
      user: { id: '1' },
      isAuthenticated: true,
    });
  });

  it('returns the balance from the wallet store', () => {
    givenStore();

    const { result } = renderHook(() => useWalletBalance());

    expect(result.current.balance).toBe(1234.5);
    expect(result.current.error).toBeNull();
  });

  it('returns the balance error from the wallet store', () => {
    givenStore({ balanceError: 'Error al cargar los datos' });

    const { result } = renderHook(() => useWalletBalance());

    expect(result.current.error).toBe('Error al cargar los datos');
  });

  it('clears the error and fetches the balance of the session user when retried', () => {
    givenStore();
    const { result } = renderHook(() => useWalletBalance());

    result.current.handleRetry();

    expect(mockClearBalanceError).toHaveBeenCalledTimes(1);
    expect(mockFetchBalance).toHaveBeenCalledWith('1');
  });
});
