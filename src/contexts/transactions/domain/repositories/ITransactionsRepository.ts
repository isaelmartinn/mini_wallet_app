import type { Result } from '@shared/domain/result';
import type { Money } from '@shared/domain/value-objects';
import type { TransactionReceipt } from '@contexts/transactions/domain/entities/TransactionReceipt';
import type { Recipient } from '@contexts/transactions/domain/value-objects/Recipient';

export interface ITransactionsRepository {
  sendMoney(
    amount: Money,
    recipient: Recipient,
  ): Promise<Result<TransactionReceipt>>;
}
