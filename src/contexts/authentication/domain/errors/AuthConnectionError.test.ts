import { AuthConnectionError } from './AuthConnectionError';
import { DomainError } from '@shared/domain/errors';

describe('AuthConnectionError', () => {
  it('uses the default user-facing message', () => {
    const error = new AuthConnectionError();

    expect(error.message).toBe('Error de conexión. Intenta de nuevo.');
    expect(error.name).toBe('AuthConnectionError');
  });

  it('extends DomainError', () => {
    expect(new AuthConnectionError()).toBeInstanceOf(DomainError);
  });
});
