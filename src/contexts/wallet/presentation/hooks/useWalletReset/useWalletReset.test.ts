import { renderHook } from '@testing-library/react-native';
import { useWalletReset } from './useWalletReset';
import { useWalletStore } from '@contexts/wallet/presentation/store';

jest.mock('@contexts/wallet/presentation/store');

describe('useWalletReset', () => {
  it('returns the reset action of the wallet store', () => {
    const mockReset = jest.fn();
    (useWalletStore as unknown as jest.Mock).mockImplementation(selector =>
      selector({ reset: mockReset }),
    );

    const { result } = renderHook(() => useWalletReset());

    expect(result.current).toBe(mockReset);
  });
});
