import { useAuthStore } from '@contexts/authentication/presentation/store';
import type { User } from '@contexts/authentication/domain';

export interface UseAuthSessionReturn {
  user: User | null;
  isAuthenticated: boolean;
}

export const useAuthSession = (): UseAuthSessionReturn => {
  const user = useAuthStore(state => state.user);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);

  return { user, isAuthenticated };
};
