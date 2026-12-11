import { DomainError } from '@shared/domain';

export class AuthConnectionError extends DomainError {
  constructor(message: string = 'Error de conexión. Intenta de nuevo.') {
    super(message);
    this.name = 'AuthConnectionError';
  }
}
