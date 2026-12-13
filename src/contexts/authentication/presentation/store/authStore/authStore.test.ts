import { createAuthStore } from './authStore';
import { LoginUseCase } from '@contexts/authentication/application/use-cases/LoginUseCase/LoginUseCase';
import { LogoutUseCase } from '@contexts/authentication/application/use-cases/LogoutUseCase/LogoutUseCase';
import { AuthConnectionError } from '@contexts/authentication/domain/errors/AuthConnectionError/AuthConnectionError';
import { InvalidCredentialsError } from '@contexts/authentication/domain/errors/InvalidCredentialsError/InvalidCredentialsError';
import { User } from '@contexts/authentication/domain/entities/User/User';
import { type IAuthRepository } from '@contexts/authentication/domain/repositories/IAuthRepository/IAuthRepository';
import { Result } from '@shared/domain';

const SESSION_KEY = 'auth-storage';

const createMemoryStorage = (initial: Record<string, string> = {}) => {
  const items = new Map<string, string>(Object.entries(initial));

  return {
    items,
    getItem: (name: string): string | null => items.get(name) ?? null,
    setItem: (name: string, value: string): void => {
      items.set(name, value);
    },
    removeItem: (name: string): void => {
      items.delete(name);
    },
  };
};

const juan = new User('1', 'Juan Pérez', 583501, 'juan@example.com');

describe('authStore', () => {
  let repository: jest.Mocked<IAuthRepository>;
  let storage: ReturnType<typeof createMemoryStorage>;

  const buildStore = (initial?: Record<string, string>) => {
    storage = createMemoryStorage(initial);
    return createAuthStore({
      loginUseCase: new LoginUseCase(repository),
      logoutUseCase: new LogoutUseCase(repository),
      sessionStorage: storage,
    });
  };

  beforeEach(() => {
    repository = {
      login: jest.fn(),
      logout: jest.fn().mockReturnValue(Result.ok(undefined)),
    };
  });

  describe('login', () => {
    it('stores the user and marks the session as authenticated', async () => {
      repository.login.mockResolvedValue(Result.ok(juan));
      const store = buildStore();

      await store.getState().login({ identifier: 'juan@example.com' });

      expect(store.getState().user).toEqual(juan);
      expect(store.getState().isAuthenticated).toBe(true);
      expect(store.getState().isLoading).toBe(false);
      expect(store.getState().error).toBeNull();
    });

    it('exposes the loading state while the login is pending', async () => {
      let resolveLogin: (value: Result<User>) => void = () => undefined;
      repository.login.mockReturnValue(
        new Promise(resolve => {
          resolveLogin = resolve;
        }),
      );
      const store = buildStore();

      const pending = store
        .getState()
        .login({ identifier: 'juan@example.com' });
      expect(store.getState().isLoading).toBe(true);

      resolveLogin(Result.ok(juan));
      await pending;
      expect(store.getState().isLoading).toBe(false);
    });

    it('shows the validation message for an invalid identifier without calling the repository', async () => {
      const store = buildStore();

      await store.getState().login({ identifier: 'invalid' });

      expect(store.getState().error).toBe('El formato del email no es válido');
      expect(store.getState().isAuthenticated).toBe(false);
      expect(store.getState().isLoading).toBe(false);
      expect(repository.login).not.toHaveBeenCalled();
    });

    it('shows the required message for an empty identifier', async () => {
      const store = buildStore();

      await store.getState().login({ identifier: '' });

      expect(store.getState().error).toBe('Este campo es requerido');
    });

    it('shows the repository error message when the connection fails', async () => {
      repository.login.mockResolvedValue(
        Result.fail(new AuthConnectionError()),
      );
      const store = buildStore();

      await store.getState().login({ identifier: 'juan@example.com' });

      expect(store.getState().error).toBe(
        'Error de conexión. Intenta de nuevo.',
      );
      expect(store.getState().isAuthenticated).toBe(false);
      expect(store.getState().isLoading).toBe(false);
    });

    it('shows the credentials message when the identifier is not a test user', async () => {
      repository.login.mockResolvedValue(
        Result.fail(new InvalidCredentialsError()),
      );
      const store = buildStore();

      await store.getState().login({ identifier: 'nuevo@example.com' });

      expect(store.getState().error).toBe('Credenciales inválidas');
      expect(store.getState().isAuthenticated).toBe(false);
      expect(store.getState().isLoading).toBe(false);
    });

    it('persists the session so it can be restored after restart', async () => {
      repository.login.mockResolvedValue(Result.ok(juan));
      const store = buildStore();

      await store.getState().login({ identifier: 'juan@example.com' });

      const persisted = JSON.parse(storage.items.get(SESSION_KEY) ?? '{}');
      expect(persisted.state.isAuthenticated).toBe(true);
      expect(persisted.state.user).toMatchObject({
        id: '1',
        name: 'Juan Pérez',
      });
    });

    it('restores the session from storage on startup', () => {
      const session = JSON.stringify({
        state: {
          user: { id: '1', name: 'Juan Pérez', balanceInCents: 583501 },
          isAuthenticated: true,
        },
        version: 1,
      });

      const store = buildStore({ [SESSION_KEY]: session });

      expect(store.getState().isAuthenticated).toBe(true);
      expect(store.getState().user).toMatchObject({
        id: '1',
        name: 'Juan Pérez',
      });
    });

    it('discards a session saved before the test-users-only change', () => {
      const session = JSON.stringify({
        state: {
          user: { id: 'demo', name: 'Usuario Demo', balanceInCents: 1000000 },
          isAuthenticated: true,
        },
        version: 0,
      });

      const store = buildStore({ [SESSION_KEY]: session });

      expect(store.getState().isAuthenticated).toBe(false);
      expect(store.getState().user).toBeNull();
    });
  });

  describe('logout', () => {
    it('clears the user, marks the session as logged out and clears the persisted session', async () => {
      repository.login.mockResolvedValue(Result.ok(juan));
      const store = buildStore();
      await store.getState().login({ identifier: 'juan@example.com' });

      store.getState().logout();

      expect(store.getState().user).toBeNull();
      expect(store.getState().isAuthenticated).toBe(false);
      expect(store.getState().error).toBeNull();
      expect(repository.logout).toHaveBeenCalledTimes(1);
      const persisted = JSON.parse(storage.items.get(SESSION_KEY) ?? '{}');
      expect(persisted.state.isAuthenticated).toBe(false);
      expect(persisted.state.user).toBeNull();
    });
  });

  describe('clearError', () => {
    it('removes the current error', async () => {
      repository.login.mockResolvedValue(
        Result.fail(new AuthConnectionError()),
      );
      const store = buildStore();
      await store.getState().login({ identifier: 'juan@example.com' });

      store.getState().clearError();

      expect(store.getState().error).toBeNull();
    });
  });
});
