import {
  walletApi,
  type WalletApi,
  type WalletTransactionDto,
} from '@contexts/wallet/infrastructure/api/walletApi/walletApi';
import { Result } from '@shared/domain';
import { MXN, Money } from '@shared/domain';
import { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';
import { WalletConnectionError } from '@contexts/wallet/domain/errors/WalletConnectionError/WalletConnectionError';
import { WalletDataUnavailableError } from '@contexts/wallet/domain/errors/WalletDataUnavailableError/WalletDataUnavailableError';
import {
  type IWalletRepository,
  type WalletDebitRecord,
} from '@contexts/wallet/domain/repositories/IWalletRepository/IWalletRepository';

const errorName = (error: unknown): string =>
  error instanceof Error ? error.name : 'UnknownError';

const toTransaction = (dto: WalletTransactionDto): Result<Transaction> =>
  Money.fromCents(dto.amountInCents, MXN).map(
    amount =>
      new Transaction(
        dto.id,
        amount,
        dto.date,
        dto.description,
        dto.type,
        dto.status,
        dto.recipient,
      ),
  );

const toTransactionDto = (transaction: Transaction): WalletTransactionDto => ({
  id: transaction.id,
  amountInCents: transaction.amount.cents,
  date: transaction.date,
  description: transaction.description,
  type: transaction.type,
  status: transaction.status,
  recipient: transaction.recipient,
});

export class WalletApiRepository implements IWalletRepository {
  constructor(private readonly api: WalletApi = walletApi) {}

  async getBalance(userId?: string): Promise<Result<Money>> {
    try {
      const response = await this.api.getBalance(userId);

      if (!response.success) {
        return Result.fail(new WalletDataUnavailableError(response.error));
      }

      return Money.fromCents(response.balanceInCents, MXN);
    } catch (error) {
      console.warn('[wallet] balance load failed', errorName(error));
      return Result.fail(new WalletConnectionError());
    }
  }

  async getTransactions(userId?: string): Promise<Result<Transaction[]>> {
    try {
      const response = await this.api.getTransactions(userId);

      if (!response.success) {
        return Result.fail(new WalletDataUnavailableError(response.error));
      }

      return response.transactions.reduce<Result<Transaction[]>>(
        (collected, dto) =>
          collected.flatMap(list =>
            toTransaction(dto).map(transaction => [...list, transaction]),
          ),
        Result.ok<Transaction[]>([]),
      );
    } catch (error) {
      console.warn('[wallet] movements load failed', errorName(error));
      return Result.fail(new WalletConnectionError());
    }
  }

  async recordDebit({
    userId,
    amount,
    transaction,
  }: WalletDebitRecord): Promise<Result<void>> {
    try {
      const response = await this.api.recordDebit({
        userId,
        amountInCents: amount.cents,
        transaction: toTransactionDto(transaction),
      });

      if (!response.success) {
        console.warn('[wallet] debit record rejected');
        return Result.fail(new WalletDataUnavailableError(response.error));
      }

      return Result.ok(undefined);
    } catch (error) {
      console.warn('[wallet] debit record failed', errorName(error));
      return Result.fail(new WalletConnectionError());
    }
  }
}
