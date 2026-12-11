import { renderHook } from '@testing-library/react-native';
import { useWalletBalance } from './useWalletBalance';
import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

jest.mock('@core/di/providers/WalletProvider/WalletProvider');

describe('useWalletBalance', () => {
  it('returns the balance from the wallet store', () => {
    (useWalletStore as unknown as jest.Mock).mockImplementation(selector =>
      selector({ balance: 1234.5 }),
    );

    const { result } = renderHook(() => useWalletBalance());

    expect(result.current).toBe(1234.5);
  });
});
