import { DomainError } from '@shared/domain/errors';

export class WalletDataUnavailableError extends DomainError {
  constructor(message: string = 'Error al cargar los datos') {
    super(message);
    this.name = 'WalletDataUnavailableError';
  }
}
