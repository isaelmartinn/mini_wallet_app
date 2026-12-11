import type { TransactionErrorType } from '@contexts/transactions/domain/errors/TransactionFailedError/TransactionFailedError';

export interface TransactionResult {
  success: boolean;
  transactionId?: string;
  errorType?: TransactionErrorType;
  errorMessage?: string;
}
