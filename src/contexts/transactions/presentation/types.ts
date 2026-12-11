import type { TransactionErrorType } from '@contexts/transactions/domain';

export interface TransactionResult {
  success: boolean;
  transactionId?: string;
  errorType?: TransactionErrorType;
  errorMessage?: string;
}
