import { WalletApiRepository } from '@contexts/wallet/infrastructure/repositories/WalletApiRepository/WalletApiRepository';
import { GetWalletDataUseCase } from '@contexts/wallet/application/use-cases/GetWalletDataUseCase/GetWalletDataUseCase';
import { RefreshWalletDataUseCase } from '@contexts/wallet/application/use-cases/RefreshWalletDataUseCase/RefreshWalletDataUseCase';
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
const repository = new WalletApiRepository();

export const WalletProvider = {
  repository,
  getWalletDataUseCase: new GetWalletDataUseCase(repository),
  refreshWalletDataUseCase: new RefreshWalletDataUseCase(repository),
};

export const useWalletStore = createWalletStore(WalletProvider);

const walletStateRepository = createWalletStateRepository(useWalletStore);

export const walletUseCases = {
  getBalanceUseCase: new GetBalanceUseCase(walletStateRepository),
  recordDebitUseCase: new RecordDebitUseCase(walletStateRepository),
};
