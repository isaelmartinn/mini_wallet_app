import {
  walletApi,
  type WalletTransactionDto,
} from '@contexts/wallet/infrastructure/api';
import { Result } from '@shared/domain/result';
import { MXN, Money } from '@shared/domain/value-objects';
import {
  Transaction,
  Wallet,
  WalletConnectionError,
  WalletDataUnavailableError,
  type IWalletRepository,
} from '@contexts/wallet/domain';

const errorName = (error: unknown): string =>
  error instanceof Error ? error.name : 'UnknownError';

const toTransaction = (dto: WalletTransactionDto): Transaction =>
  new Transaction(
    dto.id,
    dto.amount,
    dto.date,
    dto.description,
    dto.type,
    dto.status,
    dto.recipient,
  );

export class WalletApiRepository implements IWalletRepository {
  async getWallet(userId?: string): Promise<Result<Wallet>> {
    try {
      const response = await walletApi.getWalletData(userId);

      if (!response.success) {
        return Result.fail(new WalletDataUnavailableError(response.error));
      }

      return Money.fromCents(response.balanceInCents, MXN).flatMap(balance =>
        Result.ok(
          new Wallet(balance, response.transactions.map(toTransaction)),
        ),
      );
    } catch (error) {
      console.warn('[wallet] data load failed', errorName(error));
      return Result.fail(new WalletConnectionError());
    }
  }
}
