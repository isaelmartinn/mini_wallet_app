import { Result } from '@shared/domain/result';
import {
  Identifier,
  type IAuthRepository,
  type User,
} from '@contexts/authentication/domain';

export class LoginUseCase {
  constructor(private readonly repository: IAuthRepository) {}

  async execute(rawIdentifier: string): Promise<Result<User>> {
    const identifier = Identifier.create(rawIdentifier);
    const value = identifier.value;

    if (!value) {
      return Result.fail(identifier.error!);
    }

    return this.repository.login(value);
  }
}
