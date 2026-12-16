import { Result } from '@shared/domain';
import { MXN, Money } from '@shared/domain';
import {
  type IWalletGateway,
  type WalletDebit,
} from '@contexts/transactions/domain/repositories/IWalletGateway/IWalletGateway';
import {
  TransactionErrorType,
  TransactionFailedError,
} from '@contexts/transactions/domain/errors/TransactionFailedError/TransactionFailedError';
import type { GetBalanceUseCase, RecordDebitUseCase } from '@contexts/wallet';

export class WalletGateway implements IWalletGateway {
  constructor(
    private readonly getBalanceUseCase: GetBalanceUseCase,
    private readonly recordDebitUseCase: RecordDebitUseCase,
    private readonly getCurrentUserId: () => string | undefined,
  ) {}

  getBalance(): Result<Money> {
    return this.getBalanceUseCase
      .execute()
      .flatMap(pesos => Money.fromPesos(pesos, MXN));
  }

  async recordDebit({
    id,
    amount,
    date,
    description,
    recipientName,
  }: WalletDebit): Promise<Result<void>> {
    const userId = this.getCurrentUserId();

    if (!userId) {
      return Result.fail(
        new TransactionFailedError(TransactionErrorType.UNKNOWN),
      );
    }

    return this.recordDebitUseCase.execute({
      userId,
      id,
      amount: amount.toPesos(),
      date,
      description,
      recipient: recipientName,
    });
  }
}
