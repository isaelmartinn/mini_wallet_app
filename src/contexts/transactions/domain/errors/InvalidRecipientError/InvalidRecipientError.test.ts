import { DomainError } from '@shared/domain';
import { InvalidRecipientError } from './InvalidRecipientError';

describe('InvalidRecipientError', () => {
  it('keeps the reason for each invalid field', () => {
    const error = new InvalidRecipientError({
      name: 'TOO_SHORT',
      accountOrPhone: 'INVALID',
    });

    expect(error.fields).toEqual({
      name: 'TOO_SHORT',
      accountOrPhone: 'INVALID',
    });
  });

  it('describes an invalid recipient', () => {
    expect(new InvalidRecipientError({}).message).toBe('Invalid recipient');
  });

  it('is a DomainError named InvalidRecipientError', () => {
    const error = new InvalidRecipientError({});

    expect(error).toBeInstanceOf(DomainError);
    expect(error.name).toBe('InvalidRecipientError');
  });
});
