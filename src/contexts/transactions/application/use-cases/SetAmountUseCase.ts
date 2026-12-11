import { Result } from '@shared/domain/result';
import { MXN, Money } from '@shared/domain/value-objects';
import {
  type IWalletGateway,
  type TransactionValidationService,
} from '@contexts/transactions/domain';

export class SetAmountUseCase {
  constructor(
    private readonly walletGateway: IWalletGateway,
    private readonly validationService: TransactionValidationService,
  ) {}

  execute(pesos: number): Result<Money> {
    return Money.fromPesos(pesos, MXN).flatMap(amount =>
      this.walletGateway
        .getBalance()
        .flatMap(balance =>
          this.validationService.validateAmount(amount, balance),
        ),
    );
  }
}
