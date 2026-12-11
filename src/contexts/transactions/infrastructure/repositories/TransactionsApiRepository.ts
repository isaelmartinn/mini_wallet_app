import { transactionsApi } from '@contexts/transactions/infrastructure/api';
import { Result } from '@shared/domain/result';
import type { Money } from '@shared/domain/value-objects';
import {
  TransactionErrorType,
  TransactionFailedError,
  type ITransactionsRepository,
  type TransactionReceipt,
  type Recipient,
} from '@contexts/transactions/domain';

const errorName = (error: unknown): string =>
  error instanceof Error ? error.name : 'UnknownError';

export class TransactionsApiRepository implements ITransactionsRepository {
  async sendMoney(
    amount: Money,
    recipient: Recipient,
  ): Promise<Result<TransactionReceipt>> {
    try {
      const response = await transactionsApi.sendMoney(
        amount.toPesos(),
        recipient.name.value,
      );

      if (response.success && response.transactionId) {
        return Result.ok({ transactionId: response.transactionId });
      }

      return Result.fail(
        new TransactionFailedError(
          TransactionErrorType[response.errorType ?? 'UNKNOWN'],
        ),
      );
    } catch (error) {
      console.warn('[transactions] send failed', errorName(error));
      return Result.fail(
        new TransactionFailedError(TransactionErrorType.UNKNOWN),
      );
    }
  }
}
