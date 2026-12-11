import { Identifier } from './Identifier';

describe('Identifier', () => {
  it('accepts a valid email', () => {
    const result = Identifier.create('test@example.com');

    expect(result.isOk()).toBe(true);
    expect(result.value?.value).toBe('test@example.com');
  });

  it('accepts a valid phone with +52', () => {
    const result = Identifier.create('+523314530322');

    expect(result.isOk()).toBe(true);
    expect(result.value?.value).toBe('+523314530322');
  });

  it('rejects a phone without the +52 prefix with the phone rule', () => {
    const result = Identifier.create('3314530322');

    expect(result.isFail()).toBe(true);
    expect(result.error?.message).toBe('El teléfono debe iniciar con +52');
  });

  it('fails with the required message when empty', () => {
    const result = Identifier.create('');

    expect(result.error?.message).toBe('Este campo es requerido');
  });

  it('fails with the email rule when the text is not a phone', () => {
    expect(Identifier.create('invalid-email').error?.message).toBe(
      'El formato del email no es válido',
    );
    expect(Identifier.create('invalid@').error?.message).toBe(
      'El formato del email no es válido',
    );
  });

  it('reports phone rules for numbers starting with a digit', () => {
    const result = Identifier.create('+52331453032299');

    expect(result.error?.message).toBe(
      'El teléfono debe tener 10 dígitos después de +52',
    );
  });

  it('trims surrounding spaces for emails and phones', () => {
    expect(Identifier.create('  test@example.com  ').value?.value).toBe(
      'test@example.com',
    );
    expect(Identifier.create('  +523314530322  ').value?.value).toBe(
      '+523314530322',
    );
  });
});
