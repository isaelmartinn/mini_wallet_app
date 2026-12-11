import { DomainError } from '@shared/domain/errors';

export class RecipientRequiredError extends DomainError {
  constructor() {
    super('Recipient is required');
    this.name = 'RecipientRequiredError';
  }
}
