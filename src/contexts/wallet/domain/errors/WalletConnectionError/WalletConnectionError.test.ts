import { DomainError } from '@shared/domain';
import { WalletConnectionError } from './WalletConnectionError';

describe('WalletConnectionError', () => {
  it('uses a default message when none is given', () => {
    expect(new WalletConnectionError().message).toBe(
      'Error de conexión. Intenta de nuevo.',
    );
  });

  it('keeps a custom message', () => {
    expect(new WalletConnectionError('Sin red').message).toBe('Sin red');
  });

  it('is a DomainError named WalletConnectionError', () => {
    const error = new WalletConnectionError();

    expect(error).toBeInstanceOf(DomainError);
    expect(error.name).toBe('WalletConnectionError');
  });
});
