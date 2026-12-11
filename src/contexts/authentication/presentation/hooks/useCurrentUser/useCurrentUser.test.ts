import { renderHook, waitFor } from '@testing-library/react-native';
import { useCurrentUser } from './useCurrentUser';
import { di } from '@core/di/container';
import { AuthConnectionError } from '@contexts/authentication/domain/errors/AuthConnectionError/AuthConnectionError';
import { User } from '@contexts/authentication/domain/entities/User/User';
import { Result } from '@shared/domain';

jest.mock('@core/di/container', () => ({
  di: {
    auth: {
      getCurrentUserUseCase: { execute: jest.fn() },
    },
  },
}));

const execute = di.auth.getCurrentUserUseCase.execute as unknown as jest.Mock;

describe('useCurrentUser', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('starts loading with no user', () => {
    execute.mockReturnValue(new Promise(() => undefined));

    const { result } = renderHook(() => useCurrentUser());

    expect(result.current.isLoading).toBe(true);
    expect(result.current.user).toBeNull();
  });

  it('returns the current user from the use case', async () => {
    const user = new User('1', 'Juan Pérez', 583501, 'juan@example.com');
    execute.mockResolvedValue(Result.ok(user));

    const { result } = renderHook(() => useCurrentUser());

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user).toEqual(user);
  });

  it('returns null when there is no session', async () => {
    execute.mockResolvedValue(Result.ok(null));

    const { result } = renderHook(() => useCurrentUser());

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user).toBeNull();
  });

  it('returns null when the use case fails', async () => {
    execute.mockResolvedValue(Result.fail(new AuthConnectionError()));

    const { result } = renderHook(() => useCurrentUser());

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user).toBeNull();
  });
});
