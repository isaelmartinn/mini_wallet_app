import {
  AuthApiRepository,
  AuthSessionStorage,
} from '@contexts/authentication/infrastructure';
import {
  LoginUseCase,
  LogoutUseCase,
} from '@contexts/authentication/application';

/**
 * Auth context provider.
 * Provides dependency injection for authentication use cases, the repository and the session storage.
 */
const repository = new AuthApiRepository();

export const AuthProvider = {
  repository,
  sessionStorage: new AuthSessionStorage(),
  loginUseCase: new LoginUseCase(repository),
  logoutUseCase: new LogoutUseCase(repository),
};
