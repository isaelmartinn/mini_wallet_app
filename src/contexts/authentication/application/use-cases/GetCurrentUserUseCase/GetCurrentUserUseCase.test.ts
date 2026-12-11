import { GetCurrentUserUseCase } from './GetCurrentUserUseCase';
import { AuthConnectionError } from '@contexts/authentication/domain/errors/AuthConnectionError/AuthConnectionError';
import { User } from '@contexts/authentication/domain/entities/User/User';
import { type IAuthSessionRepository } from '@contexts/authentication/domain/repositories/IAuthSessionRepository/IAuthSessionRepository';
import { Result } from '@shared/domain';

describe('GetCurrentUserUseCase', () => {
  let sessionRepository: jest.Mocked<IAuthSessionRepository>;
  let useCase: GetCurrentUserUseCase;

  beforeEach(() => {
    sessionRepository = {
      getCurrentUser: jest.fn(),
    };
    useCase = new GetCurrentUserUseCase(sessionRepository);
  });

  it('returns the user from the session repository', async () => {
    const user = new User('1', 'Juan Pérez', 583501, 'juan@example.com');
    sessionRepository.getCurrentUser.mockResolvedValue(Result.ok(user));

    const result = await useCase.execute();

    expect(result.isOk()).toBe(true);
    expect(result.value).toEqual(user);
  });

  it('returns null when there is no active session', async () => {
    sessionRepository.getCurrentUser.mockResolvedValue(Result.ok(null));

    const result = await useCase.execute();

    expect(result.isOk()).toBe(true);
    expect(result.value).toBeNull();
  });

  it('returns the session repository failure', async () => {
    const error = new AuthConnectionError();
    sessionRepository.getCurrentUser.mockResolvedValue(Result.fail(error));

    const result = await useCase.execute();

    expect(result.isFail()).toBe(true);
    expect(result.error).toBe(error);
  });
});
