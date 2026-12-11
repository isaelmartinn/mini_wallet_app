import type { Result } from '@shared/domain';
import type { IDeviceSettingsRepository } from '@contexts/contacts/domain/repositories/IDeviceSettingsRepository/IDeviceSettingsRepository';

/**
 * OpenDeviceSettingsUseCase
 * Opens the device settings so the user can grant contacts permission.
 */
export class OpenDeviceSettingsUseCase {
  constructor(private readonly repository: IDeviceSettingsRepository) {}

  async execute(): Promise<Result<void>> {
    return this.repository.openSettings();
  }
}
