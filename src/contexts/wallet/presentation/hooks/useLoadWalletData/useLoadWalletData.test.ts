import { renderHook } from '@testing-library/react-native';
import { useLoadWalletData } from './useLoadWalletData';
import { useAuthSession } from '@contexts/authentication';
import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

jest.mock('@contexts/authentication', () => ({
  useAuthSession: jest.fn(),
}));
jest.mock('@core/di/providers/WalletProvider/WalletProvider');

describe('useLoadWalletData', () => {
  const mockFetchBalance = jest.fn();
  const mockFetchTransactions = jest.fn();

  const givenStore = () => {
    (useWalletStore as unknown as jest.Mock).mockImplementation(selector =>
      selector({
        fetchBalance: mockFetchBalance,
        fetchTransactions: mockFetchTransactions,
      }),
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuthSession as unknown as jest.Mock).mockReturnValue({
      user: { id: '1' },
      isAuthenticated: true,
    });
    givenStore();
  });

  it('fetches the balance and the movements for the session user when mounted', () => {
    renderHook(() => useLoadWalletData());

    expect(mockFetchBalance).toHaveBeenCalledTimes(1);
    expect(mockFetchBalance).toHaveBeenCalledWith('1');
    expect(mockFetchTransactions).toHaveBeenCalledTimes(1);
    expect(mockFetchTransactions).toHaveBeenCalledWith('1');
  });

  it('does not fetch when there is no session user', () => {
    (useAuthSession as unknown as jest.Mock).mockReturnValue({
      user: null,
      isAuthenticated: false,
    });

    renderHook(() => useLoadWalletData());

    expect(mockFetchBalance).not.toHaveBeenCalled();
    expect(mockFetchTransactions).not.toHaveBeenCalled();
  });

  it('does not fetch again when re-rendered with the same actions and user', () => {
    const { rerender } = renderHook(() => useLoadWalletData());
    rerender({});

    expect(mockFetchBalance).toHaveBeenCalledTimes(1);
    expect(mockFetchTransactions).toHaveBeenCalledTimes(1);
  });

  it('fetches again when the session user changes', () => {
    const { rerender } = renderHook(() => useLoadWalletData());
    (useAuthSession as unknown as jest.Mock).mockReturnValue({
      user: { id: '2' },
      isAuthenticated: true,
    });
    rerender({});

    expect(mockFetchBalance).toHaveBeenLastCalledWith('2');
    expect(mockFetchTransactions).toHaveBeenLastCalledWith('2');
    expect(mockFetchBalance).toHaveBeenCalledTimes(2);
    expect(mockFetchTransactions).toHaveBeenCalledTimes(2);
  });
});
