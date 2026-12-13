import { Result } from '@shared/domain';
import { AuthConnectionError } from '@contexts/authentication/domain/errors/AuthConnectionError/AuthConnectionError';
import { InvalidCredentialsError } from '@contexts/authentication/domain/errors/InvalidCredentialsError/InvalidCredentialsError';
import { User } from '@contexts/authentication/domain/entities/User/User';
import { type IAuthRepository } from '@contexts/authentication/domain/repositories/IAuthRepository/IAuthRepository';
import { type Identifier } from '@contexts/authentication/domain/value-objects/Identifier/Identifier';
import { MOCK_USERS } from '@shared/infrastructure';
import { MOCK_LOGIN_DELAY } from '@contexts/authentication/infrastructure/api/authMock/authMock';

const delay = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

const errorName = (error: unknown): string =>
  error instanceof Error ? error.name : 'UnknownError';

export class AuthApiRepository implements IAuthRepository {
  async login(identifier: Identifier): Promise<Result<User>> {
    try {
      await delay(MOCK_LOGIN_DELAY);

      const normalized = identifier.value.toLowerCase();
      const mockUser = MOCK_USERS.find(
        user =>
          user.email?.toLowerCase() === normalized ||
          user.phone?.replace(/\s/g, '') === normalized.replace(/\s/g, ''),
      );

      if (mockUser) {
        return Result.ok(
          new User(
            mockUser.id,
            mockUser.name,
            mockUser.balanceInCents,
            mockUser.email,
            mockUser.phone,
          ),
        );
      }

      return Result.fail(new InvalidCredentialsError());
    } catch (error) {
      console.warn('[auth] login failed', errorName(error));
      return Result.fail(new AuthConnectionError());
    }
  }

  logout(): Result<void> {
    return Result.ok<void>(undefined);
  }
}
