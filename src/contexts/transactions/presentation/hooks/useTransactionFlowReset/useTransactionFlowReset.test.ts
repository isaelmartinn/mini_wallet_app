import { renderHook } from '@testing-library/react-native';
import { useTransactionFlowReset } from './useTransactionFlowReset';
import { useTransactionFlowStore } from '@contexts/transactions/presentation/store';

jest.mock('@contexts/transactions/presentation/store', () => ({
  useTransactionFlowStore: jest.fn(),
}));

describe('useTransactionFlowReset', () => {
  it('returns the reset action of the transaction flow store', () => {
    const mockReset = jest.fn();
    (useTransactionFlowStore as unknown as jest.Mock).mockImplementation(
      selector => selector({ reset: mockReset }),
    );

    const { result } = renderHook(() => useTransactionFlowReset());

    expect(result.current).toBe(mockReset);
  });
});
