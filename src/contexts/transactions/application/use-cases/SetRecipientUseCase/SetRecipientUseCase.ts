import type { Result } from '@shared/domain';
import type { Recipient } from '@contexts/transactions/domain/value-objects/Recipient/Recipient';
import type { TransactionValidationService } from '@contexts/transactions/domain/services/TransactionValidationService/TransactionValidationService';

export class SetRecipientUseCase {
  constructor(
    private readonly validationService: TransactionValidationService,
  ) {}

  execute(name: string, accountOrPhone: string): Result<Recipient> {
    return this.validationService.validateRecipient(name, accountOrPhone);
  }
}
