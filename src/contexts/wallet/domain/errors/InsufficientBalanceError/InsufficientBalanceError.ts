import { DomainError } from '@shared/domain';

export class InsufficientBalanceError extends DomainError {
  constructor(message: string = 'El monto supera el saldo disponible') {
    super(message);
    this.name = 'InsufficientBalanceError';
  }
}
