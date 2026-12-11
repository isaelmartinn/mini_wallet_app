import { DomainError } from '@shared/domain/errors';

export class AuthConnectionError extends DomainError {
  constructor(message: string = 'Error de conexión. Intenta de nuevo.') {
    super(message);
    this.name = 'AuthConnectionError';
  }
}
