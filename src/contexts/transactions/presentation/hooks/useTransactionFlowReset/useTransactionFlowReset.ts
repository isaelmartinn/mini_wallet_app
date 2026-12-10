import { useTransactionFlowStore } from '@contexts/transactions/presentation/store';

export const useTransactionFlowReset = (): (() => void) =>
  useTransactionFlowStore(state => state.reset);
