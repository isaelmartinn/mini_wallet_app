import { DomainError } from '@shared/domain';

export class WalletConnectionError extends DomainError {
  constructor(message: string = 'Error de conexión. Intenta de nuevo.') {
    super(message);
    this.name = 'WalletConnectionError';
  }
}
