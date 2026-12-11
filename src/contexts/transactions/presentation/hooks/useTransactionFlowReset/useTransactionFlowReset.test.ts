import { renderHook } from '@testing-library/react-native';
import { useTransactionFlowReset } from './useTransactionFlowReset';
import { useTransactionFlowStore } from '@core/di/providers/TransactionsProvider/TransactionsProvider';

jest.mock(
  '@core/di/providers/TransactionsProvider/TransactionsProvider',
  () => ({
    useTransactionFlowStore: jest.fn(),
  }),
);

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
