import { renderHook } from '@testing-library/react-native';
import { useWalletLoading } from './useWalletLoading';
import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';

jest.mock('@core/di/providers/WalletProvider/WalletProvider');

describe('useWalletLoading', () => {
  it('returns whether the balance is loading', () => {
    (useWalletStore as unknown as jest.Mock).mockImplementation(selector =>
      selector({ isBalanceLoading: true }),
    );

    const { result } = renderHook(() => useWalletLoading());

    expect(result.current).toBe(true);
  });
});
