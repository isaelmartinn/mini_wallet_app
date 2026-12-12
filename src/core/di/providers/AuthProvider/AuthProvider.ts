import { AuthApiRepository } from '@contexts/authentication/infrastructure/repositories/AuthApiRepository/AuthApiRepository';
import { AuthSessionStorage } from '@contexts/authentication/infrastructure/persistence/AuthSessionStorage/AuthSessionStorage';
import { LoginUseCase } from '@contexts/authentication/application/use-cases/LoginUseCase/LoginUseCase';
import { LogoutUseCase } from '@contexts/authentication/application/use-cases/LogoutUseCase/LogoutUseCase';
import { createAuthStore } from '@contexts/authentication/presentation/store/authStore/authStore';

/**
 * Auth context provider.
 * Provides dependency injection for authentication use cases, the repository and the session storage.
 */
const repository = new AuthApiRepository();
const sessionStorage = new AuthSessionStorage();

export const AuthProvider = {
  repository,
  sessionStorage,
  loginUseCase: new LoginUseCase(repository),
  logoutUseCase: new LogoutUseCase(repository),
};

export const useAuthStore = createAuthStore(AuthProvider);
