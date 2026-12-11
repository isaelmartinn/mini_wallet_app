import type { Result } from '@shared/domain';
import type { IAuthSessionRepository } from '@contexts/authentication/domain/repositories/IAuthSessionRepository/IAuthSessionRepository';
import type { User } from '@contexts/authentication/domain/entities/User/User';

export class GetCurrentUserUseCase {
  constructor(private readonly sessionRepository: IAuthSessionRepository) {}

  execute(): Promise<Result<User | null>> {
    return this.sessionRepository.getCurrentUser();
  }
}
