import { DomainError } from '@shared/domain';

export class WalletDataUnavailableError extends DomainError {
  constructor(message: string = 'Error al cargar los datos') {
    super(message);
    this.name = 'WalletDataUnavailableError';
  }
}
