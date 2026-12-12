import { DomainError } from '@shared/domain';
import { InsufficientBalanceError } from './InsufficientBalanceError';

describe('InsufficientBalanceError', () => {
  it('uses a default message when none is given', () => {
    expect(new InsufficientBalanceError().message).toBe(
      'El monto supera el saldo disponible',
    );
  });

  it('keeps a custom message', () => {
    expect(new InsufficientBalanceError('Saldo bajo').message).toBe(
      'Saldo bajo',
    );
  });

  it('is a DomainError named InsufficientBalanceError', () => {
    const error = new InsufficientBalanceError();

    expect(error).toBeInstanceOf(DomainError);
    expect(error.name).toBe('InsufficientBalanceError');
  });
});
