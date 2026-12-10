import {
  ProcessTransactionUseCase,
  SetAmountUseCase,
  SetRecipientUseCase,
} from '@contexts/transactions/application';
import { TransactionValidationService } from '@contexts/transactions/domain';
import {
  TransactionsApiRepository,
  WalletGateway,
} from '@contexts/transactions/infrastructure';
import { walletUseCases } from '@contexts/wallet';

/**
 * Transactions context provider.
 * Provides dependency injection for transactions use cases, the repository and the wallet gateway.
 * The wallet is reached through its published use cases.
 */
const repository = new TransactionsApiRepository();
const validationService = new TransactionValidationService();
const walletGateway = new WalletGateway(
  walletUseCases.getBalanceUseCase,
  walletUseCases.recordDebitUseCase,
);

export const TransactionsProvider = {
  repository,
  walletGateway,
  setAmountUseCase: new SetAmountUseCase(walletGateway, validationService),
  setRecipientUseCase: new SetRecipientUseCase(validationService),
  processTransactionUseCase: new ProcessTransactionUseCase(
    repository,
    walletGateway,
    validationService,
  ),
};
