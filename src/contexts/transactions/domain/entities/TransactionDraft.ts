import { Amount } from '@contexts/transactions/domain/value-objects/Amount';
import type { Recipient } from '@contexts/transactions/domain/value-objects/Recipient';

export class TransactionDraft {
  constructor(
    readonly amount: Amount,
    readonly recipient: Recipient | null,
    readonly fee: Amount = Amount.zero(),
  ) {}

  withAmount(amount: Amount): TransactionDraft {
    return new TransactionDraft(amount, this.recipient, this.fee);
  }

  withRecipient(recipient: Recipient): TransactionDraft {
    return new TransactionDraft(this.amount, recipient, this.fee);
  }
}
