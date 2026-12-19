import assert from 'node:assert/strict';
import { Before, Given, Then, When } from '@cucumber/cucumber';
import { Result } from '@shared/domain';
import { AuthConnectionError } from '@contexts/authentication/domain/errors/AuthConnectionError/AuthConnectionError';
import { InvalidCredentialsError } from '@contexts/authentication/domain/errors/InvalidCredentialsError/InvalidCredentialsError';
import { User } from '@contexts/authentication/domain/entities/User/User';
import { type IAuthRepository } from '@contexts/authentication/domain/repositories/IAuthRepository/IAuthRepository';
import { type Identifier } from '@contexts/authentication/domain/value-objects/Identifier/Identifier';
import { LoginUseCase } from './LoginUseCase';

const MOCK_BALANCE_IN_CENTS = 583501;

interface KnownUser {
  identifier: string;
  name: string;
}

class ScriptedAuthRepository implements IAuthRepository {
  readonly identifiers: string[] = [];
  knownUser: KnownUser | null = null;
  reachable = true;

  async login(identifier: Identifier): Promise<Result<User>> {
    this.identifiers.push(identifier.value);
    const user = this.knownUser;

    if (!this.reachable) {
      return Result.fail(new AuthConnectionError());
    }

    if (!user || user.identifier !== identifier.value) {
      return Result.fail(new InvalidCredentialsError());
    }

    return Result.ok(new User('1', user.name, MOCK_BALANCE_IN_CENTS));
  }

  logout(): Result<void> {
    return Result.ok(undefined);
  }
}

let auth: ScriptedAuthRepository;
let result: Result<User> | undefined;

Before(() => {
  auth = new ScriptedAuthRepository();
  result = undefined;
});

Given(
  'the auth service knows the user {string} with the identifier {string}',
  (name: string, identifier: string) => {
    auth.knownUser = { identifier, name };
  },
);

Given('the auth service does not know the user', () => {
  auth.knownUser = null;
});

Given('the auth service cannot be reached', () => {
  auth.reachable = false;
});

When('the user logs in with {string}', async (identifier: string) => {
  const useCase = new LoginUseCase(auth);
  result = await useCase.execute(identifier);
});

Then('the login succeeds for {string}', (name: string) => {
  assert.equal(result?.isOk(), true);
  assert.equal(result?.value?.name, name);
});

Then(
  'the auth service receives the identifier {string}',
  (identifier: string) => {
    assert.deepEqual(auth.identifiers, [identifier]);
  },
);

Then('the auth service is not called', () => {
  assert.equal(auth.identifiers.length, 0);
});

Then('the login fails with the message {string}', (message: string) => {
  assert.equal(result?.error?.message, message);
});

Then('the login fails because the credentials are invalid', () => {
  assert.ok(result?.error instanceof InvalidCredentialsError);
});

Then('the login fails because the connection failed', () => {
  assert.ok(result?.error instanceof AuthConnectionError);
});
