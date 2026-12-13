import { create } from 'zustand';
import {
  persist,
  createJSONStorage,
  type StateStorage,
} from 'zustand/middleware';
import type { LoginUseCase } from '@contexts/authentication/application/use-cases/LoginUseCase/LoginUseCase';
import type { LogoutUseCase } from '@contexts/authentication/application/use-cases/LogoutUseCase/LogoutUseCase';
import type { User } from '@contexts/authentication/domain/entities/User/User';
import { AUTH_MESSAGES } from '@contexts/authentication/presentation/messages/authMessages/authMessages';

export interface LoginCredentials {
  identifier: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AuthActions {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export type AuthStore = AuthState & AuthActions;

export interface AuthStoreDependencies {
  loginUseCase: LoginUseCase;
  logoutUseCase: LogoutUseCase;
  sessionStorage: StateStorage;
}

export const createAuthStore = ({
  loginUseCase,
  logoutUseCase,
  sessionStorage,
}: AuthStoreDependencies) =>
  create<AuthStore>()(
    persist(
      set => ({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,

        login: async ({ identifier }) => {
          set({ isLoading: true, error: null });

          const result = await loginUseCase.execute(identifier);

          if (result.isOk() && result.value) {
            set({
              user: result.value,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
          } else {
            set({
              error: result.error?.message ?? AUTH_MESSAGES.loginFailed,
              isLoading: false,
            });
          }
        },

        logout: () => {
          logoutUseCase.execute();
          set({
            user: null,
            isAuthenticated: false,
            error: null,
          });
        },

        clearError: () => {
          set({ error: null });
        },
      }),
      {
        name: 'auth-storage',
        storage: createJSONStorage(() => sessionStorage),
        version: 1,
        migrate: () => ({ user: null, isAuthenticated: false }),
        partialize: state => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
        }),
      },
    ),
  );
