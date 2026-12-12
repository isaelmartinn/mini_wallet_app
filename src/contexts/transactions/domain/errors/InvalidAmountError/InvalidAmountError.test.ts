import { DomainError } from '@shared/domain';
import { InvalidAmountError } from './InvalidAmountError';

describe('InvalidAmountError', () => {
  it('describes an amount that is not greater than zero', () => {
    expect(new InvalidAmountError().message).toBe(
      'Amount must be greater than zero',
    );
  });

  it('is a DomainError named InvalidAmountError', () => {
    const error = new InvalidAmountError();

    expect(error).toBeInstanceOf(DomainError);
    expect(error.name).toBe('InvalidAmountError');
  });
});
