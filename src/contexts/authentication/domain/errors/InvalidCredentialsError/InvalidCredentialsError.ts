import { DomainError } from '@shared/domain';

export class InvalidCredentialsError extends DomainError {
  constructor(message: string = 'Credenciales inválidas') {
    super(message);
    this.name = 'InvalidCredentialsError';
  }
}
