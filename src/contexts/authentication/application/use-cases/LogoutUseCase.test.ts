import { LogoutUseCase } from './LogoutUseCase';
import type { IAuthRepository } from '@contexts/authentication/domain';
import { Result } from '@shared/domain/result';

describe('LogoutUseCase', () => {
  let repository: jest.Mocked<IAuthRepository>;
  let useCase: LogoutUseCase;

  beforeEach(() => {
    repository = {
      login: jest.fn(),
      logout: jest.fn().mockReturnValue(Result.ok(undefined)),
    };
    useCase = new LogoutUseCase(repository);
  });

  it('delegates to the repository and returns its result', () => {
    const result = useCase.execute();

    expect(repository.logout).toHaveBeenCalledTimes(1);
    expect(result.isOk()).toBe(true);
  });
});
