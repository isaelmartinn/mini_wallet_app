import { DomainError } from '@shared/domain/errors';
import { ContactsReadError } from './ContactsReadError';

describe('ContactsReadError', () => {
  it('should use a default message when none is given', () => {
    const error = new ContactsReadError();

    expect(error.message).toBe('No se pudieron leer los contactos');
  });

  it('should keep a custom message', () => {
    const error = new ContactsReadError('read failed');

    expect(error.message).toBe('read failed');
  });

  it('should be a DomainError named after the business situation', () => {
    const error = new ContactsReadError();

    expect(error).toBeInstanceOf(DomainError);
    expect(error.name).toBe('ContactsReadError');
  });
});
