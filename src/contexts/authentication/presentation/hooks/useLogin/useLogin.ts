import { useState, useCallback } from 'react';
import { useAuthStore } from '@core/di/providers/AuthProvider/AuthProvider';

export interface UseLoginReturn {
  identifier: string;
  handleIdentifierChange: (text: string) => void;
  handleLogin: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

export const useLogin = (): UseLoginReturn => {
  const [identifier, setIdentifier] = useState('');

  const login = useAuthStore(state => state.login);
  const isLoading = useAuthStore(state => state.isLoading);
  const error = useAuthStore(state => state.error);
  const clearError = useAuthStore(state => state.clearError);

  const handleIdentifierChange = useCallback(
    (text: string) => {
      setIdentifier(text);
      clearError();
    },
    [clearError],
  );

  const handleLogin = useCallback(async () => {
    await login({ identifier });
  }, [identifier, login]);

  return {
    identifier,
    handleIdentifierChange,
    handleLogin,
    isLoading,
    error,
  };
};
