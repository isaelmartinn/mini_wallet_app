import { AuthApiRepository } from './AuthApiRepository';
import { Identifier } from '@contexts/authentication/domain/value-objects/Identifier/Identifier';
import { MOCK_LOGIN_DELAY } from '@contexts/authentication/infrastructure/api/authMock/authMock';
import { AuthConnectionError } from '@contexts/authentication/domain/errors/AuthConnectionError/AuthConnectionError';
import { InvalidCredentialsError } from '@contexts/authentication/domain/errors/InvalidCredentialsError/InvalidCredentialsError';

const identifierOf = (value: string): Identifier => {
  const result = Identifier.create(value);
  return result.value!;
};

describe('AuthApiRepository', () => {
  let repository: AuthApiRepository;

  beforeEach(() => {
    jest.useFakeTimers();
    repository = new AuthApiRepository();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  const login = async (value: string) => {
    const promise = repository.login(identifierOf(value));
    jest.advanceTimersByTime(MOCK_LOGIN_DELAY);
    return promise;
  };

  it('returns the mock user matching the email', async () => {
    const result = await login('juan@example.com');

    expect(result.isOk()).toBe(true);
    expect(result.value).toMatchObject({
      id: '1',
      name: 'Juan Pérez',
      email: 'juan@example.com',
      balanceInCents: 583501,
    });
  });

  it('returns the mock user matching the phone ignoring spaces', async () => {
    const result = await login('+525512345678');

    expect(result.value).toMatchObject({
      id: '1',
      phone: '+525512345678',
    });
  });

  it('fails with InvalidCredentialsError when the email does not belong to a test user', async () => {
    const result = await login('nuevo@example.com');

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(InvalidCredentialsError);
    expect(result.error?.message).toBe('Credenciales inválidas');
  });

  it('fails with InvalidCredentialsError when the phone does not belong to a test user', async () => {
    const result = await login('+523300000000');

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(InvalidCredentialsError);
  });

  it('waits for the mock login delay before failing an unknown identifier', async () => {
    const promise = repository.login(identifierOf('nuevo@example.com'));
    const onResolved = jest.fn();
    promise.then(onResolved);

    jest.advanceTimersByTime(MOCK_LOGIN_DELAY - 1);
    await Promise.resolve();
    expect(onResolved).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    await promise;
    expect(onResolved).toHaveBeenCalledTimes(1);
  });

  it('waits for the mock login delay before resolving', async () => {
    const promise = repository.login(identifierOf('juan@example.com'));
    const onResolved = jest.fn();
    promise.then(onResolved);

    jest.advanceTimersByTime(MOCK_LOGIN_DELAY - 1);
    await Promise.resolve();
    expect(onResolved).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    await promise;
    expect(onResolved).toHaveBeenCalledTimes(1);
  });

  it('maps an unexpected failure to AuthConnectionError and logs only the error name', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.spyOn(globalThis, 'setTimeout').mockImplementation(() => {
      throw new Error('timer unavailable');
    });

    const result = await repository.login(identifierOf('juan@example.com'));

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(AuthConnectionError);
    expect(warn).toHaveBeenCalledWith('[auth] login failed', 'Error');
  });

  it('logs out successfully', () => {
    expect(repository.logout().isOk()).toBe(true);
  });
});
