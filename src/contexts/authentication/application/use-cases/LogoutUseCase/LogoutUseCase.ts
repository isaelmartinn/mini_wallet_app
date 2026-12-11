import type { Result } from '@shared/domain';
import type { IAuthRepository } from '@contexts/authentication/domain/repositories/IAuthRepository/IAuthRepository';

export class LogoutUseCase {
  constructor(private readonly repository: IAuthRepository) {}

  execute(): Result<void> {
    return this.repository.logout();
  }
}
