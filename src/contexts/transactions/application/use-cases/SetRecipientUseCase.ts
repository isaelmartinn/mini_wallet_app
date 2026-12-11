import type { Result } from '@shared/domain/result';
import type {
  Recipient,
  TransactionValidationService,
} from '@contexts/transactions/domain';

export class SetRecipientUseCase {
  constructor(
    private readonly validationService: TransactionValidationService,
  ) {}

  execute(name: string, accountOrPhone: string): Result<Recipient> {
    return this.validationService.validateRecipient(name, accountOrPhone);
  }
}
