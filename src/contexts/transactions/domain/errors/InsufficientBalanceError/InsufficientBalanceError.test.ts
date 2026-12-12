import { DomainError } from '@shared/domain';
import { InsufficientBalanceError } from './InsufficientBalanceError';

describe('InsufficientBalanceError', () => {
  it('describes the amount exceeding the balance', () => {
    expect(new InsufficientBalanceError().message).toBe(
      'Amount exceeds the available balance',
    );
  });

  it('is a DomainError named InsufficientBalanceError', () => {
    const error = new InsufficientBalanceError();

    expect(error).toBeInstanceOf(DomainError);
    expect(error.name).toBe('InsufficientBalanceError');
  });
});
