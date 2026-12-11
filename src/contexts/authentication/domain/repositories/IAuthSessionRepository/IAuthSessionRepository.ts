import type { Result } from '@shared/domain';
import type { User } from '@contexts/authentication/domain/entities/User/User';

export interface IAuthSessionRepository {
  getCurrentUser(): Promise<Result<User | null>>;
}
