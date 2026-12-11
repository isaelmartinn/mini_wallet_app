import type { Result } from '@shared/domain/result';
import type { User } from '@contexts/authentication/domain/entities';

export interface IAuthSessionRepository {
  getCurrentUser(): Promise<Result<User | null>>;
}
