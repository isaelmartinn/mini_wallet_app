import { Result } from '@shared/domain/result';
import {
  Money,
  Transaction,
  type IWalletStateRepository,
} from '@contexts/wallet/domain';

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
    return Money.fromPesos(amount).map(money => {
      const transaction = new Transaction(
        id,
        amount,
        date,
        description,
        'out',
        'completed',
        recipient,
      );

      this.walletState.saveWallet(
        this.walletState.getWallet().debit(money).addTransaction(transaction),
      );
    });
  }
}
