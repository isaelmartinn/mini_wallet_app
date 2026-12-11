import {
  AuthApiRepository,
  AuthSessionRepository,
  AuthSessionStorage,
} from '@contexts/authentication/infrastructure';
import {
  GetCurrentUserUseCase,
  LoginUseCase,
  LogoutUseCase,
} from '@contexts/authentication/application';

/**
 * Auth context provider.
 * Provides dependency injection for authentication use cases, the repository and the session storage.
 */
const repository = new AuthApiRepository();
const sessionStorage = new AuthSessionStorage();
const sessionRepository = new AuthSessionRepository(sessionStorage);

export const AuthProvider = {
  repository,
  sessionStorage,
  loginUseCase: new LoginUseCase(repository),
  logoutUseCase: new LogoutUseCase(repository),
  getCurrentUserUseCase: new GetCurrentUserUseCase(sessionRepository),
};
