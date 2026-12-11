import { DomainError } from '@shared/domain/errors';

export class InsufficientBalanceError extends DomainError {
  constructor() {
    super('Amount exceeds the available balance');
    this.name = 'InsufficientBalanceError';
  }
}
