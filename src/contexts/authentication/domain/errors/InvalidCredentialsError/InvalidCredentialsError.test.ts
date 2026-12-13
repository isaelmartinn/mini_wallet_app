import { InvalidCredentialsError } from './InvalidCredentialsError';
import { DomainError } from '@shared/domain';

describe('InvalidCredentialsError', () => {
  it('uses the default user-facing message', () => {
    const error = new InvalidCredentialsError();

    expect(error.message).toBe('Credenciales inválidas');
    expect(error.name).toBe('InvalidCredentialsError');
  });

  it('extends DomainError', () => {
    expect(new InvalidCredentialsError()).toBeInstanceOf(DomainError);
  });
});
