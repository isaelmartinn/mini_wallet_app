import { DomainError } from '@shared/domain/errors';

export enum TransactionErrorType {
  INSUFFICIENT_FUNDS = 'INSUFFICIENT_FUNDS',
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT = 'TIMEOUT',
  UNKNOWN = 'UNKNOWN',
}

export class TransactionFailedError extends DomainError {
  constructor(readonly errorType: TransactionErrorType) {
    super('Transaction failed');
    this.name = 'TransactionFailedError';
  }
}
