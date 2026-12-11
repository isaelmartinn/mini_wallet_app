import { Result } from '@shared/domain';
import { MXN, Money } from '@shared/domain';
import {
  type IWalletGateway,
  type WalletDebit,
} from '@contexts/transactions/domain/repositories/IWalletGateway/IWalletGateway';
import type { GetBalanceUseCase, RecordDebitUseCase } from '@contexts/wallet';

export class WalletGateway implements IWalletGateway {
  constructor(
    private readonly getBalanceUseCase: GetBalanceUseCase,
    private readonly recordDebitUseCase: RecordDebitUseCase,
  ) {}

  getBalance(): Result<Money> {
    return this.getBalanceUseCase
      .execute()
      .flatMap(pesos => Money.fromPesos(pesos, MXN));
  }

  recordDebit({
    id,
    amount,
    date,
    description,
    recipientName,
  }: WalletDebit): Result<void> {
    return this.recordDebitUseCase.execute({
      id,
      amount: amount.toPesos(),
      date,
      description,
      recipient: recipientName,
    });
  }
}
