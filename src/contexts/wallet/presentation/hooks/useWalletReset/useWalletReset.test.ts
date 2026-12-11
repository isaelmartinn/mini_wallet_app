import { renderHook } from '@testing-library/react-native';
import { useWalletReset } from './useWalletReset';
import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

jest.mock('@core/di/providers/WalletProvider/WalletProvider');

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
