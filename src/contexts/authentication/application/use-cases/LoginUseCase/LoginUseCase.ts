import { Result } from '@shared/domain';
import { Identifier } from '@contexts/authentication/domain/value-objects/Identifier/Identifier';
import { type IAuthRepository } from '@contexts/authentication/domain/repositories/IAuthRepository/IAuthRepository';
import { type User } from '@contexts/authentication/domain/entities/User/User';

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
