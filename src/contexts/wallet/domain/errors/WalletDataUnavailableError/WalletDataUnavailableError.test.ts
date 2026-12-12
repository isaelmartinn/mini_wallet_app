import { DomainError } from '@shared/domain';
import { WalletDataUnavailableError } from './WalletDataUnavailableError';

describe('WalletDataUnavailableError', () => {
  it('uses a default message when none is given', () => {
    expect(new WalletDataUnavailableError().message).toBe(
      'Error al cargar los datos',
    );
  });

  it('keeps a custom message', () => {
    expect(new WalletDataUnavailableError('API Error').message).toBe(
      'API Error',
    );
  });

  it('is a DomainError named WalletDataUnavailableError', () => {
    const error = new WalletDataUnavailableError();

    expect(error).toBeInstanceOf(DomainError);
    expect(error.name).toBe('WalletDataUnavailableError');
  });
});
