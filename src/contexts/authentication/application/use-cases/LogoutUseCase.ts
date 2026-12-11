import type { Result } from '@shared/domain/result';
import type { IAuthRepository } from '@contexts/authentication/domain';

export class LogoutUseCase {
  constructor(private readonly repository: IAuthRepository) {}

  execute(): Result<void> {
    return this.repository.logout();
  }
}
