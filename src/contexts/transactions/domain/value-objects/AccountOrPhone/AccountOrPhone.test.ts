import { AccountOrPhone } from './AccountOrPhone';
import { InvalidRecipientError } from '@contexts/transactions/domain/errors/InvalidRecipientError/InvalidRecipientError';

const fieldsOf = (error: unknown) => {
  expect(error).toBeInstanceOf(InvalidRecipientError);
  return (error as InvalidRecipientError).fields;
};

describe('AccountOrPhone', () => {
  it('accepts a 10 digit number', () => {
    const result = AccountOrPhone.create('1234567890');

    expect(result.isOk()).toBe(true);
    expect(result.value?.value).toBe('1234567890');
  });

  it('keeps only the digits of a formatted number', () => {
    const result = AccountOrPhone.create(' 123-456-7890 ');

    expect(result.value?.value).toBe('1234567890');
  });

  it('rejects an empty value', () => {
    expect(fieldsOf(AccountOrPhone.create('').error)).toEqual({
      accountOrPhone: 'REQUIRED',
    });
  });

  it('rejects a value with only spaces', () => {
    expect(fieldsOf(AccountOrPhone.create('   ').error)).toEqual({
      accountOrPhone: 'REQUIRED',
    });
  });

  it('rejects fewer than 10 digits', () => {
    expect(fieldsOf(AccountOrPhone.create('123456789').error)).toEqual({
      accountOrPhone: 'INVALID',
    });
  });

  it('rejects more than 10 digits', () => {
    expect(fieldsOf(AccountOrPhone.create('12345678901').error)).toEqual({
      accountOrPhone: 'INVALID',
    });
  });

  it('rejects a value without digits', () => {
    expect(fieldsOf(AccountOrPhone.create('abc').error)).toEqual({
      accountOrPhone: 'INVALID',
    });
  });
});
