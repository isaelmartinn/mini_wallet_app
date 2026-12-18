import { createWalletApi } from '@contexts/wallet/infrastructure/api/walletApi/walletApi';
import { WalletApiRepository } from '@contexts/wallet/infrastructure/repositories/WalletApiRepository/WalletApiRepository';
import { forcedOutcomeControl } from '@core/di/providers/DebugProvider/DebugProvider';
import { FetchBalanceUseCase } from '@contexts/wallet/application/use-cases/FetchBalanceUseCase/FetchBalanceUseCase';
import { FetchTransactionsUseCase } from '@contexts/wallet/application/use-cases/FetchTransactionsUseCase/FetchTransactionsUseCase';
import { GetBalanceUseCase } from '@contexts/wallet/application/use-cases/GetBalanceUseCase/GetBalanceUseCase';
import { RecordDebitUseCase } from '@contexts/wallet/application/use-cases/RecordDebitUseCase/RecordDebitUseCase';
import {
  createWalletStateRepository,
  createWalletStore,
} from '@contexts/wallet/presentation/store/walletStore/walletStore';

/**
 * Wallet context provider.
 * Provides dependency injection for wallet use cases and the repository.
 * The current user is passed in by the presentation layer from the auth session.
 */
export const walletApi = createWalletApi({
  isDebugOutcomeForced: () => forcedOutcomeControl.get() !== null,
});
const repository = new WalletApiRepository(walletApi);

export const WalletProvider = {
  repository,
  fetchBalanceUseCase: new FetchBalanceUseCase(repository),
  fetchTransactionsUseCase: new FetchTransactionsUseCase(repository),
};

export const useWalletStore = createWalletStore(WalletProvider);

const walletStateRepository = createWalletStateRepository(useWalletStore);

export const walletUseCases = {
  getBalanceUseCase: new GetBalanceUseCase(walletStateRepository),
  recordDebitUseCase: new RecordDebitUseCase(walletStateRepository, repository),
};
