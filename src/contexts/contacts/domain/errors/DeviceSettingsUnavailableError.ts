import { DomainError } from '@shared/domain/errors';

/**
 * DeviceSettingsUnavailableError
 * Returned when the device settings screen cannot be opened.
 */
export class DeviceSettingsUnavailableError extends DomainError {
  constructor(
    message: string = 'No se pudo abrir la configuración del dispositivo',
  ) {
    super(message);
    this.name = 'DeviceSettingsUnavailableError';
  }
}
