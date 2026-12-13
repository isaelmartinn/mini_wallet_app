import { type TransactionsApi } from '@contexts/transactions/infrastructure/api/transactionsApi/transactionsApi';
import { Result } from '@shared/domain';
import type { Money } from '@shared/domain';
import {
  TransactionErrorType,
  TransactionFailedError,
} from '@contexts/transactions/domain/errors/TransactionFailedError/TransactionFailedError';
import { type ITransactionsRepository } from '@contexts/transactions/domain/repositories/ITransactionsRepository/ITransactionsRepository';
import { type TransactionReceipt } from '@contexts/transactions/domain/entities/TransactionReceipt/TransactionReceipt';
import { type Recipient } from '@contexts/transactions/domain/value-objects/Recipient/Recipient';

const errorName = (error: unknown): string =>
  error instanceof Error ? error.name : 'UnknownError';

export interface TransactionsApiRepositoryOptions {
  api: TransactionsApi;
}

export class TransactionsApiRepository implements ITransactionsRepository {
  private readonly api: TransactionsApi;

  constructor({ api }: TransactionsApiRepositoryOptions) {
    this.api = api;
  }

  async sendMoney(
    amount: Money,
    recipient: Recipient,
  ): Promise<Result<TransactionReceipt>> {
    try {
      const response = await this.api.sendMoney(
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
