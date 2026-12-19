import { DomainError } from '@shared/domain';

export class AmountLimitExceededError extends DomainError {
  constructor() {
    super('Amount exceeds the transfer limit');
    this.name = 'AmountLimitExceededError';
  }
}
