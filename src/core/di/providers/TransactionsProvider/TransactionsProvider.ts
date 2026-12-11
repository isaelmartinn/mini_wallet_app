import { ProcessTransactionUseCase } from '@contexts/transactions/application/use-cases/ProcessTransactionUseCase/ProcessTransactionUseCase';
import { SetAmountUseCase } from '@contexts/transactions/application/use-cases/SetAmountUseCase/SetAmountUseCase';
import { SetRecipientUseCase } from '@contexts/transactions/application/use-cases/SetRecipientUseCase/SetRecipientUseCase';
import { TransactionValidationService } from '@contexts/transactions/domain/services/TransactionValidationService/TransactionValidationService';
import { TransactionsApiRepository } from '@contexts/transactions/infrastructure/repositories/TransactionsApiRepository/TransactionsApiRepository';
import { WalletGateway } from '@contexts/transactions/infrastructure/gateways/WalletGateway/WalletGateway';
import { createTransactionFlowStore } from '@contexts/transactions/presentation/store/transactionFlowStore/transactionFlowStore';
import { walletUseCases } from '../WalletProvider/WalletProvider';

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

export const useTransactionFlowStore =
  createTransactionFlowStore(TransactionsProvider);
