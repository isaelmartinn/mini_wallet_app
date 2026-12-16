import {
  walletApi,
  type WalletApi,
  type WalletTransactionDto,
} from '@contexts/wallet/infrastructure/api/walletApi/walletApi';
import { Result } from '@shared/domain';
import { MXN, Money } from '@shared/domain';
import { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';
import { Wallet } from '@contexts/wallet/domain/entities/Wallet/Wallet';
import { WalletConnectionError } from '@contexts/wallet/domain/errors/WalletConnectionError/WalletConnectionError';
import { WalletDataUnavailableError } from '@contexts/wallet/domain/errors/WalletDataUnavailableError/WalletDataUnavailableError';
import { type IWalletRepository } from '@contexts/wallet/domain/repositories/IWalletRepository/IWalletRepository';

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
  constructor(private readonly api: WalletApi = walletApi) {}

  async getWallet(userId?: string): Promise<Result<Wallet>> {
    try {
      const response = await this.api.getWalletData(userId);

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
