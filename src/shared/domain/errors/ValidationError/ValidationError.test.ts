import { DomainError } from '../DomainError/DomainError';
import { ValidationError } from './ValidationError';

describe('ValidationError', () => {
  it('keeps the message it was created with', () => {
    const error = new ValidationError('El monto no es válido');

    expect(error.message).toBe('El monto no es válido');
  });

  it('is a DomainError named ValidationError', () => {
    const error = new ValidationError('El monto no es válido');

    expect(error).toBeInstanceOf(DomainError);
    expect(error).toBeInstanceOf(ValidationError);
    expect(error.name).toBe('ValidationError');
  });
});
