import { Result } from '@shared/domain/result';
import {
  Amount,
  type IWalletGateway,
  type TransactionValidationService,
} from '@contexts/transactions/domain';

export class SetAmountUseCase {
  constructor(
    private readonly walletGateway: IWalletGateway,
    private readonly validationService: TransactionValidationService,
  ) {}

  execute(pesos: number): Result<Amount> {
    return Amount.fromPesos(pesos).flatMap(amount =>
      this.walletGateway
        .getBalance()
        .flatMap(balance =>
          this.validationService.validateAmount(amount, balance),
        ),
    );
  }
}
