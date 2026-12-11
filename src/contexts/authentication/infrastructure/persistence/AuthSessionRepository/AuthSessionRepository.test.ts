import { AuthSessionRepository } from './AuthSessionRepository';
import { AuthConnectionError } from '@contexts/authentication/domain/errors/AuthConnectionError/AuthConnectionError';
import { User } from '@contexts/authentication/domain/entities/User/User';

const SESSION_KEY = 'auth-storage';

const persistedSession = (state: object): string =>
  JSON.stringify({ state, version: 0 });

describe('AuthSessionRepository', () => {
  let getItem: jest.Mock;
  let repository: AuthSessionRepository;

  beforeEach(() => {
    getItem = jest.fn();
    repository = new AuthSessionRepository({ getItem });
  });

  it('returns null when no session is stored', async () => {
    getItem.mockResolvedValue(null);

    const result = await repository.getCurrentUser();

    expect(getItem).toHaveBeenCalledWith(SESSION_KEY);
    expect(result.isOk()).toBe(true);
    expect(result.value).toBeNull();
  });

  it('rebuilds the user from the persisted session', async () => {
    getItem.mockResolvedValue(
      persistedSession({
        user: {
          id: '1',
          name: 'Juan Pérez',
          balanceInCents: 583501,
          email: 'juan@example.com',
        },
        isAuthenticated: true,
      }),
    );

    const result = await repository.getCurrentUser();

    expect(result.value).toBeInstanceOf(User);
    expect(result.value).toEqual(
      new User('1', 'Juan Pérez', 583501, 'juan@example.com'),
    );
  });

  it('returns null when the persisted session has no user', async () => {
    getItem.mockResolvedValue(
      persistedSession({ user: null, isAuthenticated: false }),
    );

    const result = await repository.getCurrentUser();

    expect(result.isOk()).toBe(true);
    expect(result.value).toBeNull();
  });

  it('returns a connection error when the storage read fails', async () => {
    getItem.mockRejectedValue(new Error('storage unavailable'));

    const result = await repository.getCurrentUser();

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(AuthConnectionError);
  });

  it('returns a connection error when the persisted session is malformed', async () => {
    getItem.mockResolvedValue('{invalid json');

    const result = await repository.getCurrentUser();

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(AuthConnectionError);
  });
});
