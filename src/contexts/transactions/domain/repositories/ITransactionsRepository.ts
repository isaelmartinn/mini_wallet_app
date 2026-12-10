import type { Result } from '@shared/domain/result';
import type { TransactionReceipt } from '@contexts/transactions/domain/entities/TransactionReceipt';
import type { Amount } from '@contexts/transactions/domain/value-objects/Amount';
import type { Recipient } from '@contexts/transactions/domain/value-objects/Recipient';

export interface ITransactionsRepository {
  sendMoney(
    amount: Amount,
    recipient: Recipient,
  ): Promise<Result<TransactionReceipt>>;
}
