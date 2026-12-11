import { MXN, Money } from '@shared/domain/value-objects';
import type { Recipient } from '@contexts/transactions/domain/value-objects/Recipient';

export class TransactionDraft {
  constructor(
    readonly amount: Money,
    readonly recipient: Recipient | null,
    readonly fee: Money = Money.zero(MXN),
  ) {}

  withAmount(amount: Money): TransactionDraft {
    return new TransactionDraft(amount, this.recipient, this.fee);
  }

  withRecipient(recipient: Recipient): TransactionDraft {
    return new TransactionDraft(this.amount, recipient, this.fee);
  }
}
