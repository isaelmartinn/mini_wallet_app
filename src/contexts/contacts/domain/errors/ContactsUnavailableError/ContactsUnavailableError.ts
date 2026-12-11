import { DomainError } from '@shared/domain';

/**
 * ContactsUnavailableError
 * Thrown when the native contacts module is not available.
 */
export class ContactsUnavailableError extends DomainError {
  constructor(message: string = 'El módulo de contactos no está disponible') {
    super(message);
    this.name = 'ContactsUnavailableError';
  }
}
