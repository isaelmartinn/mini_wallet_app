import { Result } from '@shared/domain';
import { MXN, Money } from '@shared/domain';
import { type IWalletGateway } from '@contexts/transactions/domain/repositories/IWalletGateway/IWalletGateway';
import { type TransactionValidationService } from '@contexts/transactions/domain/services/TransactionValidationService/TransactionValidationService';

export class SetAmountUseCase {
  constructor(
    private readonly walletGateway: IWalletGateway,
    private readonly validationService: TransactionValidationService,
  ) {}

  execute(amountText: string): Result<Money> {
    return Money.fromDecimalString(amountText, MXN).flatMap(amount =>
      this.walletGateway
        .getBalance()
        .flatMap(balance =>
          this.validationService.validateAmount(amount, balance),
        ),
    );
  }
}
