import type { Result } from '@shared/domain';
import type { Money } from '@shared/domain';
import type { TransactionReceipt } from '@contexts/transactions/domain/entities/TransactionReceipt/TransactionReceipt';
import type { Recipient } from '@contexts/transactions/domain/value-objects/Recipient/Recipient';

export interface ITransactionsRepository {
  sendMoney(
    amount: Money,
    recipient: Recipient,
  ): Promise<Result<TransactionReceipt>>;
}
