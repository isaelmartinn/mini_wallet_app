import { create } from 'zustand';
import {
  persist,
  createJSONStorage,
  type StateStorage,
} from 'zustand/middleware';
import { di } from '@core/di/container';
import type {
  LoginUseCase,
  LogoutUseCase,
} from '@contexts/authentication/application';
import type { User } from '@contexts/authentication/domain';
import { AUTH_MESSAGES } from '@contexts/authentication/presentation/messages';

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
        partialize: state => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
        }),
      },
    ),
  );

export const useAuthStore = createAuthStore(di.auth);
