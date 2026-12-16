import { Result } from '@shared/domain';
import { MXN, Money } from '@shared/domain';
import { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';
import { type IWalletStateRepository } from '@contexts/wallet/domain/repositories/IWalletStateRepository/IWalletStateRepository';
import { type IWalletRepository } from '@contexts/wallet/domain/repositories/IWalletRepository/IWalletRepository';

export interface RecordDebitInput {
  userId: string;
  id: string;
  amount: number;
  date: string;
  description: string;
  recipient: string;
}

export class RecordDebitUseCase {
  constructor(
    private readonly walletState: IWalletStateRepository,
    private readonly walletRepository: IWalletRepository,
  ) {}

  async execute({
    userId,
    id,
    amount,
    date,
    description,
    recipient,
  }: RecordDebitInput): Promise<Result<void>> {
    const money = Money.fromPesos(amount, MXN);
    const debited = money.flatMap(value =>
      this.walletState.getWallet().debit(value),
    );

    if (debited.isFail()) {
      return Result.fail(debited.error!);
    }

    const transaction = new Transaction(
      id,
      amount,
      date,
      description,
      'out',
      'completed',
      recipient,
    );
    const recorded = await this.walletRepository.recordDebit({
      userId,
      amount: money.getOrThrow(),
      transaction,
    });

    return recorded.onSuccess(() =>
      this.walletState.saveWallet(
        debited.getOrThrow().addTransaction(transaction),
      ),
    );
  }
}
