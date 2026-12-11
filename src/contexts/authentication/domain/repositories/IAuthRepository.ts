import type { Result } from '@shared/domain/result';
import type { User } from '@contexts/authentication/domain/entities';
import type { Identifier } from '@contexts/authentication/domain/value-objects';

export interface IAuthRepository {
  login(identifier: Identifier): Promise<Result<User>>;
  logout(): Result<void>;
}
