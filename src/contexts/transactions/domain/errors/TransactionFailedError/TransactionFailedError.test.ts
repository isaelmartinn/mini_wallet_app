import { DomainError } from '@shared/domain';
import {
  TransactionErrorType,
  TransactionFailedError,
} from './TransactionFailedError';

describe('TransactionFailedError', () => {
  it('keeps the type of the failure', () => {
    const error = new TransactionFailedError(TransactionErrorType.TIMEOUT);

    expect(error.errorType).toBe(TransactionErrorType.TIMEOUT);
  });

  it('describes a failed transaction', () => {
    const error = new TransactionFailedError(TransactionErrorType.UNKNOWN);

    expect(error.message).toBe('Transaction failed');
  });

  it('is a DomainError named TransactionFailedError', () => {
    const error = new TransactionFailedError(TransactionErrorType.UNKNOWN);

    expect(error).toBeInstanceOf(DomainError);
    expect(error.name).toBe('TransactionFailedError');
  });
});
