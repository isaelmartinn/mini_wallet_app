import { Result } from '@shared/domain';
import { MXN, Money } from '@shared/domain';
import { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';
import { type IWalletStateRepository } from '@contexts/wallet/domain/repositories/IWalletStateRepository/IWalletStateRepository';
import { type IWalletRepository } from '@contexts/wallet/domain/repositories/IWalletRepository/IWalletRepository';

export interface RecordDebitInput {
  userId: string;
  id: string;
  amountInCents: number;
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
    amountInCents,
    date,
    description,
    recipient,
  }: RecordDebitInput): Promise<Result<void>> {
    const debit = Money.fromCents(amountInCents, MXN).flatMap(amount =>
      this.walletState
        .getWallet()
        .debit(amount)
        .map(wallet => ({ amount, wallet })),
    );

    if (debit.isFail()) {
      return Result.fail(debit.error!);
    }

    const { amount, wallet } = debit.value!;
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
      amount,
      transaction,
    });

    return recorded.onSuccess(() =>
      this.walletState.saveWallet(wallet.addTransaction(transaction)),
    );
  }
}
