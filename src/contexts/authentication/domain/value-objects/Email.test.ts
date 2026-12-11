import { Email } from './Email';

describe('Email', () => {
  it('creates an email from a valid address', () => {
    const result = Email.create('test@example.com');

    expect(result.isOk()).toBe(true);
    expect(result.value?.value).toBe('test@example.com');
  });

  it('trims surrounding spaces', () => {
    const result = Email.create('  test@example.com  ');

    expect(result.value?.value).toBe('test@example.com');
  });

  it('fails when the email is empty', () => {
    const result = Email.create('   ');

    expect(result.isFail()).toBe(true);
    expect(result.error?.message).toBe('El email es requerido');
  });

  it('fails when the format is invalid', () => {
    const result = Email.create('invalid-email');

    expect(result.isFail()).toBe(true);
    expect(result.error?.message).toBe('El formato del email no es válido');
  });

  it('compares by value', () => {
    const first = Email.create('a@example.com').value;
    const second = Email.create('a@example.com').value;

    expect(first?.equals(second!)).toBe(true);
  });
});
