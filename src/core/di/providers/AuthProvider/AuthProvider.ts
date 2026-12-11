import { AuthApiRepository } from '@contexts/authentication/infrastructure/repositories/AuthApiRepository/AuthApiRepository';
import { AuthSessionRepository } from '@contexts/authentication/infrastructure/persistence/AuthSessionRepository/AuthSessionRepository';
import { AuthSessionStorage } from '@contexts/authentication/infrastructure/persistence/AuthSessionStorage/AuthSessionStorage';
import { GetCurrentUserUseCase } from '@contexts/authentication/application/use-cases/GetCurrentUserUseCase/GetCurrentUserUseCase';
import { LoginUseCase } from '@contexts/authentication/application/use-cases/LoginUseCase/LoginUseCase';
import { LogoutUseCase } from '@contexts/authentication/application/use-cases/LogoutUseCase/LogoutUseCase';
import { createAuthStore } from '@contexts/authentication/presentation/store/authStore/authStore';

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

export const useAuthStore = createAuthStore(AuthProvider);
