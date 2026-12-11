import { Result } from '@shared/domain';
import { MXN, Money } from '@shared/domain';
import { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';
import { type IWalletStateRepository } from '@contexts/wallet/domain/repositories/IWalletStateRepository/IWalletStateRepository';

export interface RecordDebitInput {
  id: string;
  amount: number;
  date: string;
  description: string;
  recipient: string;
}

export class RecordDebitUseCase {
  constructor(private readonly walletState: IWalletStateRepository) {}

  execute({
    id,
    amount,
    date,
    description,
    recipient,
  }: RecordDebitInput): Result<void> {
    return Money.fromPesos(amount, MXN).flatMap(money =>
      this.walletState
        .getWallet()
        .debit(money)
        .map(wallet => {
          const transaction = new Transaction(
            id,
            amount,
            date,
            description,
            'out',
            'completed',
            recipient,
          );

          this.walletState.saveWallet(wallet.addTransaction(transaction));
        }),
    );
  }
}
