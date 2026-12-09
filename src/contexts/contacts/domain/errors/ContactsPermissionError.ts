import { DomainError } from '@shared/domain/errors';

/**
 * ContactsPermissionError
 * Thrown when permission to access contacts is denied.
 */
export class ContactsPermissionError extends DomainError {
  constructor(message: string = 'Permiso de contactos denegado') {
    super(message);
    this.name = 'ContactsPermissionError';
  }
}
