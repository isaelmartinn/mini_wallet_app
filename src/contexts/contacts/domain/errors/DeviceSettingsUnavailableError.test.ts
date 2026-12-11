import { DomainError } from '@shared/domain/errors';
import { DeviceSettingsUnavailableError } from './DeviceSettingsUnavailableError';

describe('DeviceSettingsUnavailableError', () => {
  it('should use a default message when none is given', () => {
    const error = new DeviceSettingsUnavailableError();

    expect(error.message).toBe(
      'No se pudo abrir la configuración del dispositivo',
    );
  });

  it('should keep a custom message', () => {
    const error = new DeviceSettingsUnavailableError('settings failed');

    expect(error.message).toBe('settings failed');
  });

  it('should be a DomainError named after the business situation', () => {
    const error = new DeviceSettingsUnavailableError();

    expect(error).toBeInstanceOf(DomainError);
    expect(error.name).toBe('DeviceSettingsUnavailableError');
  });
});
