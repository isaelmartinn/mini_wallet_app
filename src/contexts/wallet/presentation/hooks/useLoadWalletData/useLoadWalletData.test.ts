import { renderHook } from '@testing-library/react-native';
import { useLoadWalletData } from './useLoadWalletData';
import { useWalletStore } from '@contexts/wallet/presentation/store';

jest.mock('@contexts/wallet/presentation/store');

describe('useLoadWalletData', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('fetches wallet data when mounted', () => {
    const fetchWalletData = jest.fn();
    (useWalletStore as unknown as jest.Mock).mockImplementation(selector =>
      selector({ fetchWalletData }),
    );

    renderHook(() => useLoadWalletData());

    expect(fetchWalletData).toHaveBeenCalledTimes(1);
  });

  it('does not fetch again when re-rendered with the same action', () => {
    const fetchWalletData = jest.fn();
    (useWalletStore as unknown as jest.Mock).mockImplementation(selector =>
      selector({ fetchWalletData }),
    );

    const { rerender } = renderHook(() => useLoadWalletData());
    rerender({});

    expect(fetchWalletData).toHaveBeenCalledTimes(1);
  });
});
