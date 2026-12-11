import { useTransactionFlowStore } from '@core/di/providers/TransactionsProvider/TransactionsProvider';

export const useTransactionFlowReset = (): (() => void) =>
  useTransactionFlowStore(state => state.reset);
