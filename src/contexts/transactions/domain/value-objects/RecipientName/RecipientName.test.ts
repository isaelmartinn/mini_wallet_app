import { RecipientName } from './RecipientName';
import { InvalidRecipientError } from '@contexts/transactions/domain/errors/InvalidRecipientError/InvalidRecipientError';

const fieldsOf = (error: unknown) => {
  expect(error).toBeInstanceOf(InvalidRecipientError);
  return (error as InvalidRecipientError).fields;
};

describe('RecipientName', () => {
  it('accepts a name', () => {
    const result = RecipientName.create('Juan Pérez');

    expect(result.isOk()).toBe(true);
    expect(result.value?.value).toBe('Juan Pérez');
  });

  it('trims surrounding spaces', () => {
    expect(RecipientName.create('  Juan Pérez  ').value?.value).toBe(
      'Juan Pérez',
    );
  });

  it('rejects an empty name', () => {
    expect(fieldsOf(RecipientName.create('').error)).toEqual({
      name: 'REQUIRED',
    });
  });

  it('rejects a name with only spaces', () => {
    expect(fieldsOf(RecipientName.create('   ').error)).toEqual({
      name: 'REQUIRED',
    });
  });

  it('rejects a name shorter than 3 characters', () => {
    expect(fieldsOf(RecipientName.create('AB').error)).toEqual({
      name: 'TOO_SHORT',
    });
  });

  it('accepts a name with exactly 3 characters', () => {
    expect(RecipientName.create('ABC').isOk()).toBe(true);
  });
});
