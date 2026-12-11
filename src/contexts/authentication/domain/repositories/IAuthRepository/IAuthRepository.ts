import type { Result } from '@shared/domain';
import type { User } from '@contexts/authentication/domain/entities/User/User';
import type { Identifier } from '@contexts/authentication/domain/value-objects/Identifier/Identifier';

export interface IAuthRepository {
  login(identifier: Identifier): Promise<Result<User>>;
  logout(): Result<void>;
}
