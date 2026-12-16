import { Result } from '@shared/domain';
import { RecipientRequiredError } from '@contexts/transactions/domain/errors/RecipientRequiredError/RecipientRequiredError';
import { type ITransactionsRepository } from '@contexts/transactions/domain/repositories/ITransactionsRepository/ITransactionsRepository';
import { type IWalletGateway } from '@contexts/transactions/domain/repositories/IWalletGateway/IWalletGateway';
import { type TransactionDraft } from '@contexts/transactions/domain/entities/TransactionDraft/TransactionDraft';
import { type TransactionReceipt } from '@contexts/transactions/domain/entities/TransactionReceipt/TransactionReceipt';
import { type TransactionValidationService } from '@contexts/transactions/domain/services/TransactionValidationService/TransactionValidationService';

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

    if (sent.isFail()) {
      return sent;
    }

    await this.walletGateway.recordDebit({
      id: sent.getOrThrow().transactionId,
      amount: draft.amount,
      date: new Date().toISOString(),
      description: `Transferencia a ${recipient.name.value}`,
      recipientName: recipient.name.value,
    });

    return sent;
  }
}
