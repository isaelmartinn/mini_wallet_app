import { useAuthStore } from '@core/di/providers/AuthProvider/AuthProvider';
import type { User } from '@contexts/authentication/domain/entities/User/User';

export interface UseAuthSessionReturn {
  user: User | null;
  isAuthenticated: boolean;
}

export const useAuthSession = (): UseAuthSessionReturn => {
  const user = useAuthStore(state => state.user);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);

  return { user, isAuthenticated };
};
