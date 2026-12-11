import { LoginUseCase } from './LoginUseCase';
import { AuthConnectionError } from '@contexts/authentication/domain/errors/AuthConnectionError/AuthConnectionError';
import { User } from '@contexts/authentication/domain/entities/User/User';
import { type IAuthRepository } from '@contexts/authentication/domain/repositories/IAuthRepository/IAuthRepository';
import { Result } from '@shared/domain';

describe('LoginUseCase', () => {
  let repository: jest.Mocked<IAuthRepository>;
  let useCase: LoginUseCase;

  beforeEach(() => {
    repository = {
      login: jest.fn(),
      logout: jest.fn(),
    };
    useCase = new LoginUseCase(repository);
  });

  it('returns the user when the repository logs in', async () => {
    const user = new User('1', 'Juan Pérez', 583501, 'juan@example.com');
    repository.login.mockResolvedValue(Result.ok(user));

    const result = await useCase.execute('juan@example.com');

    expect(result.isOk()).toBe(true);
    expect(result.value).toEqual(user);
  });

  it('passes the trimmed identifier to the repository', async () => {
    repository.login.mockResolvedValue(
      Result.ok(new User('1', 'Juan Pérez', 583501)),
    );

    await useCase.execute('  +523314530322  ');

    expect(repository.login).toHaveBeenCalledTimes(1);
    expect(repository.login.mock.calls[0][0].value).toBe('+523314530322');
  });

  it('fails with a validation error without calling the repository', async () => {
    const result = await useCase.execute('invalid');

    expect(result.isFail()).toBe(true);
    expect(result.error?.message).toBe('El formato del email no es válido');
    expect(repository.login).not.toHaveBeenCalled();
  });

  it('fails with the required message for an empty identifier', async () => {
    const result = await useCase.execute('   ');

    expect(result.error?.message).toBe('Este campo es requerido');
    expect(repository.login).not.toHaveBeenCalled();
  });

  it('returns the repository failure', async () => {
    const error = new AuthConnectionError();
    repository.login.mockResolvedValue(Result.fail(error));

    const result = await useCase.execute('juan@example.com');

    expect(result.isFail()).toBe(true);
    expect(result.error).toBe(error);
  });
});
