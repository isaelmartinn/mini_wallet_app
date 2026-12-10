import { Result } from '@shared/domain/result';
import {
  RecipientRequiredError,
  type ITransactionsRepository,
  type IWalletGateway,
  type TransactionDraft,
  type TransactionReceipt,
  type TransactionValidationService,
} from '@contexts/transactions/domain';

export class ProcessTransactionUseCase {
  constructor(
    private readonly repository: ITransactionsRepository,
    private readonly walletGateway: IWalletGateway,
    private readonly validationService: TransactionValidationService,
  ) {}

  async execute(draft: TransactionDraft): Promise<Result<TransactionReceipt>> {
    const { recipient } = draft;

    if (!recipient) {
      return Result.fail(new RecipientRequiredError());
    }

    const validation = this.walletGateway
      .getBalance()
      .flatMap(balance =>
        this.validationService.validateAmount(draft.amount, balance),
      );

    if (validation.isFail()) {
      return Result.fail(validation.error!);
    }

    const sent = await this.repository.sendMoney(draft.amount, recipient);

    sent.onSuccess(receipt =>
      this.walletGateway.recordDebit({
        id: receipt.transactionId,
        amount: draft.amount,
        date: new Date().toISOString(),
        description: `Transferencia a ${recipient.name.value}`,
        recipientName: recipient.name.value,
      }),
    );

    return sent;
  }
}
