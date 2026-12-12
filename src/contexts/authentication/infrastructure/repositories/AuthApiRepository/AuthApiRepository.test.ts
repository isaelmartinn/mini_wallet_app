import { AuthApiRepository } from './AuthApiRepository';
import { Identifier } from '@contexts/authentication/domain/value-objects/Identifier/Identifier';
import { DEFAULT_BALANCE_IN_CENTS } from '@shared/infrastructure';
import { MOCK_LOGIN_DELAY } from '@contexts/authentication/infrastructure/api/authMock/authMock';
import { AuthConnectionError } from '@contexts/authentication/domain/errors/AuthConnectionError/AuthConnectionError';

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

  it('returns a demo user with the email when the identifier is unknown', async () => {
    const result = await login('nuevo@example.com');

    expect(result.value).toMatchObject({
      name: 'Usuario Demo',
      email: 'nuevo@example.com',
      phone: undefined,
      balanceInCents: DEFAULT_BALANCE_IN_CENTS,
    });
  });

  it('returns a demo user with the phone when the identifier is an unknown phone', async () => {
    const result = await login('+523300000000');

    expect(result.value).toMatchObject({
      name: 'Usuario Demo',
      phone: '+523300000000',
      email: undefined,
    });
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
