import { DomainError } from '@shared/domain/errors';
import { ContactsUnavailableError } from './ContactsUnavailableError';

describe('ContactsUnavailableError', () => {
  it('should use a default message when none is given', () => {
    const error = new ContactsUnavailableError();

    expect(error.message).toBe('El módulo de contactos no está disponible');
  });

  it('should keep a custom message', () => {
    const error = new ContactsUnavailableError('native module missing');

    expect(error.message).toBe('native module missing');
  });

  it('should be a DomainError named after the business situation', () => {
    const error = new ContactsUnavailableError();

    expect(error).toBeInstanceOf(DomainError);
    expect(error.name).toBe('ContactsUnavailableError');
  });
});
