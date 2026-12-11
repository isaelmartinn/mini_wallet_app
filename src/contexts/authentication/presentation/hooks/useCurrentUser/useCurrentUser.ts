import { useEffect, useState } from 'react';
import { di } from '@core/di/container';
import type { User } from '@contexts/authentication/domain/entities/User/User';

export interface UseCurrentUserReturn {
  user: User | null;
  isLoading: boolean;
}

export const useCurrentUser = (): UseCurrentUserReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    di.auth.getCurrentUserUseCase.execute().then(result => {
      if (isActive) {
        setUser(result.value ?? null);
        setIsLoading(false);
      }
    });

    return () => {
      isActive = false;
    };
  }, []);

  return { user, isLoading };
};
