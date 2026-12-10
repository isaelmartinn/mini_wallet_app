import { Result } from '@shared/domain/result';
import {
  Amount,
  type IWalletGateway,
  type WalletDebit,
} from '@contexts/transactions/domain';
import type { GetBalanceUseCase, RecordDebitUseCase } from '@contexts/wallet';

export class WalletGateway implements IWalletGateway {
  constructor(
    private readonly getBalanceUseCase: GetBalanceUseCase,
    private readonly recordDebitUseCase: RecordDebitUseCase,
  ) {}

  getBalance(): Result<Amount> {
    return this.getBalanceUseCase
      .execute()
      .flatMap(pesos => Amount.fromPesos(pesos));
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
