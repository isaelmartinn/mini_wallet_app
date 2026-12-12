import { renderHook } from '@testing-library/react-native';
import { useLoadWalletData } from './useLoadWalletData';
import { useAuthSession } from '@contexts/authentication';
import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

jest.mock('@contexts/authentication', () => ({
  useAuthSession: jest.fn(),
}));
jest.mock('@core/di/providers/WalletProvider/WalletProvider');

describe('useLoadWalletData', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useAuthSession as unknown as jest.Mock).mockReturnValue({
      user: { id: '1' },
      isAuthenticated: true,
    });
  });

  it('fetches wallet data for the session user when mounted', () => {
    const fetchWalletData = jest.fn();
    (useWalletStore as unknown as jest.Mock).mockImplementation(selector =>
      selector({ fetchWalletData }),
    );

    renderHook(() => useLoadWalletData());

    expect(fetchWalletData).toHaveBeenCalledTimes(1);
    expect(fetchWalletData).toHaveBeenCalledWith('1');
  });

  it('does not fetch when there is no session user', () => {
    (useAuthSession as unknown as jest.Mock).mockReturnValue({
      user: null,
      isAuthenticated: false,
    });
    const fetchWalletData = jest.fn();
    (useWalletStore as unknown as jest.Mock).mockImplementation(selector =>
      selector({ fetchWalletData }),
    );

    renderHook(() => useLoadWalletData());

    expect(fetchWalletData).not.toHaveBeenCalled();
  });

  it('does not fetch again when re-rendered with the same action and user', () => {
    const fetchWalletData = jest.fn();
    (useWalletStore as unknown as jest.Mock).mockImplementation(selector =>
      selector({ fetchWalletData }),
    );

    const { rerender } = renderHook(() => useLoadWalletData());
    rerender({});

    expect(fetchWalletData).toHaveBeenCalledTimes(1);
  });

  it('fetches again when the session user changes', () => {
    const fetchWalletData = jest.fn();
    (useWalletStore as unknown as jest.Mock).mockImplementation(selector =>
      selector({ fetchWalletData }),
    );

    const { rerender } = renderHook(() => useLoadWalletData());
    (useAuthSession as unknown as jest.Mock).mockReturnValue({
      user: { id: '2' },
      isAuthenticated: true,
    });
    rerender({});

    expect(fetchWalletData).toHaveBeenLastCalledWith('2');
    expect(fetchWalletData).toHaveBeenCalledTimes(2);
  });
});
