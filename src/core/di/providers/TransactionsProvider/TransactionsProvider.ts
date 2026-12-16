import { ProcessTransactionUseCase } from '@contexts/transactions/application/use-cases/ProcessTransactionUseCase/ProcessTransactionUseCase';
import { SetAmountUseCase } from '@contexts/transactions/application/use-cases/SetAmountUseCase/SetAmountUseCase';
import { SetRecipientUseCase } from '@contexts/transactions/application/use-cases/SetRecipientUseCase/SetRecipientUseCase';
import { TransactionValidationService } from '@contexts/transactions/domain/services/TransactionValidationService/TransactionValidationService';
import { createTransactionsApi } from '@contexts/transactions/infrastructure/api/transactionsApi/transactionsApi';
import { TransactionsApiRepository } from '@contexts/transactions/infrastructure/repositories/TransactionsApiRepository/TransactionsApiRepository';
import { WalletGateway } from '@contexts/transactions/infrastructure/gateways/WalletGateway/WalletGateway';
import { createTransactionFlowStore } from '@contexts/transactions/presentation/store/transactionFlowStore/transactionFlowStore';
import { forcedOutcomeControl } from '@core/di/providers/DebugProvider/DebugProvider';
import { useAuthStore } from '@core/di/providers/AuthProvider/AuthProvider';
import { walletUseCases } from '../WalletProvider/WalletProvider';

/**
 * Transactions context provider.
 * Provides dependency injection for transactions use cases, the repository and the wallet gateway.
 * The wallet is reached through its published use cases.
 * The forced outcome is a debug-only control, enabled in __DEV__ builds only.
 */
const repository = new TransactionsApiRepository({
  api: createTransactionsApi({ getForcedOutcome: forcedOutcomeControl.get }),
});
const validationService = new TransactionValidationService();
const walletGateway = new WalletGateway(
  walletUseCases.getBalanceUseCase,
  walletUseCases.recordDebitUseCase,
  () => useAuthStore.getState().user?.id,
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
