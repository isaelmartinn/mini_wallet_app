import { renderHook } from '@testing-library/react-native';
import { useAuthSession } from './useAuthSession';
import { useAuthStore } from '@core/di/providers/AuthProvider/AuthProvider';
import { User } from '@contexts/authentication/domain/entities/User/User';

jest.mock('@core/di/providers/AuthProvider/AuthProvider');

describe('useAuthSession', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns the user and the authentication flag from the auth store', () => {
    const user = new User('1', 'Juan Pérez', 583501, 'juan@example.com');
    (useAuthStore as unknown as jest.Mock).mockImplementation(selector =>
      selector({ user, isAuthenticated: true }),
    );

    const { result } = renderHook(() => useAuthSession());

    expect(result.current).toEqual({ user, isAuthenticated: true });
  });

  it('returns no user and not authenticated when the session is closed', () => {
    (useAuthStore as unknown as jest.Mock).mockImplementation(selector =>
      selector({ user: null, isAuthenticated: false }),
    );

    const { result } = renderHook(() => useAuthSession());

    expect(result.current).toEqual({ user: null, isAuthenticated: false });
  });
});
