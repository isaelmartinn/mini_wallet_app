import { PhoneNumber } from './PhoneNumber';

describe('PhoneNumber', () => {
  it('creates a phone number from a valid Mexican number', () => {
    const result = PhoneNumber.create('+523314530322');

    expect(result.isOk()).toBe(true);
    expect(result.value?.value).toBe('+523314530322');
  });

  it('trims surrounding spaces', () => {
    const result = PhoneNumber.create('  +523314530322  ');

    expect(result.value?.value).toBe('+523314530322');
  });

  it('fails when the phone is empty', () => {
    const result = PhoneNumber.create('');

    expect(result.error?.message).toBe('El teléfono es requerido');
  });

  it('fails when the number does not start with +52', () => {
    const result = PhoneNumber.create('3314530322');

    expect(result.error?.message).toBe('El teléfono debe iniciar con +52');
  });

  it('fails when there are not 10 digits after +52', () => {
    const tooShort = PhoneNumber.create('+52331453032');
    const tooLong = PhoneNumber.create('+52331453032299');

    expect(tooShort.error?.message).toBe(
      'El teléfono debe tener 10 dígitos después de +52',
    );
    expect(tooLong.error?.message).toBe(
      'El teléfono debe tener 10 dígitos después de +52',
    );
  });

  it('fails when the digits contain non-numeric characters', () => {
    const result = PhoneNumber.create('+52331abc0322');

    expect(result.error?.message).toBe(
      'El teléfono solo debe contener números',
    );
  });

  it('compares by value', () => {
    const first = PhoneNumber.create('+523314530322').value;
    const second = PhoneNumber.create('+523314530322').value;

    expect(first?.equals(second!)).toBe(true);
  });
});
