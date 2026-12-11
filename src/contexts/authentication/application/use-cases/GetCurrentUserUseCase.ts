import type { Result } from '@shared/domain/result';
import type {
  IAuthSessionRepository,
  User,
} from '@contexts/authentication/domain';

export class GetCurrentUserUseCase {
  constructor(private readonly sessionRepository: IAuthSessionRepository) {}

  execute(): Promise<Result<User | null>> {
    return this.sessionRepository.getCurrentUser();
  }
}
