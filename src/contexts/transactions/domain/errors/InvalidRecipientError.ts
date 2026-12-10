import { DomainError } from '@shared/domain/errors';

export type RecipientFieldError = 'REQUIRED' | 'TOO_SHORT' | 'INVALID';

export interface RecipientFieldErrors {
  name?: RecipientFieldError;
  accountOrPhone?: RecipientFieldError;
}

export class InvalidRecipientError extends DomainError {
  constructor(readonly fields: RecipientFieldErrors) {
    super('Invalid recipient');
    this.name = 'InvalidRecipientError';
  }
}
