import { Result } from '@shared/domain';
import { AuthConnectionError } from '@contexts/authentication/domain/errors/AuthConnectionError/AuthConnectionError';
import { User } from '@contexts/authentication/domain/entities/User/User';
import { type IAuthSessionRepository } from '@contexts/authentication/domain/repositories/IAuthSessionRepository/IAuthSessionRepository';

const SESSION_KEY = 'auth-storage';

interface PersistedUser {
  id: string;
  name: string;
  balanceInCents: number;
  email?: string;
  phone?: string;
}

interface PersistedSession {
  state: {
    user: PersistedUser | null;
  };
}

const errorName = (error: unknown): string =>
  error instanceof Error ? error.name : 'UnknownError';

export class AuthSessionRepository implements IAuthSessionRepository {
  constructor(
    private readonly storage: { getItem(name: string): Promise<string | null> },
  ) {}

  async getCurrentUser(): Promise<Result<User | null>> {
    try {
      const raw = await this.storage.getItem(SESSION_KEY);

      if (!raw) {
        return Result.ok(null);
      }

      const { state } = JSON.parse(raw) as PersistedSession;
      const user = state.user;

      if (!user) {
        return Result.ok(null);
      }

      return Result.ok(
        new User(
          user.id,
          user.name,
          user.balanceInCents,
          user.email,
          user.phone,
        ),
      );
    } catch (error) {
      console.warn('[auth] session read failed', errorName(error));
      return Result.fail(new AuthConnectionError());
    }
  }
}
