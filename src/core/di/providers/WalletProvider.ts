import { WalletApiRepository } from '@contexts/wallet/infrastructure';
import {
  GetWalletDataUseCase,
  RefreshWalletDataUseCase,
} from '@contexts/wallet/application';
import { AuthProvider } from './AuthProvider';

/**
 * Wallet context provider.
 * Provides dependency injection for wallet use cases and the repository.
 * The current user comes from the authentication context through its published use case.
 */
const repository = new WalletApiRepository();

export const WalletProvider = {
  repository,
  getWalletDataUseCase: new GetWalletDataUseCase(repository),
  refreshWalletDataUseCase: new RefreshWalletDataUseCase(repository),
  getCurrentUserUseCase: AuthProvider.getCurrentUserUseCase,
};
