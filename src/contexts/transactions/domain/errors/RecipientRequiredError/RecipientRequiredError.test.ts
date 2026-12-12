import { DomainError } from '@shared/domain';
import { RecipientRequiredError } from './RecipientRequiredError';

describe('RecipientRequiredError', () => {
  it('describes a missing recipient', () => {
    expect(new RecipientRequiredError().message).toBe('Recipient is required');
  });

  it('is a DomainError named RecipientRequiredError', () => {
    const error = new RecipientRequiredError();

    expect(error).toBeInstanceOf(DomainError);
    expect(error.name).toBe('RecipientRequiredError');
  });
});
