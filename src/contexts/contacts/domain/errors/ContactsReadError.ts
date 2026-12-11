import { DomainError } from '@shared/domain/errors';

/**
 * ContactsReadError
 * Thrown when the contacts could not be read from the device.
 */
export class ContactsReadError extends DomainError {
  constructor(message: string = 'No se pudieron leer los contactos') {
    super(message);
    this.name = 'ContactsReadError';
  }
}
