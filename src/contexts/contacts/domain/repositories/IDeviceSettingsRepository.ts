import type { Result } from '@shared/domain/result';

/**
 * IDeviceSettingsRepository
 * Port interface for opening the device settings screen.
 * Implementations should handle platform interactions.
 */
export interface IDeviceSettingsRepository {
  /**
   * Opens the app settings screen of the device.
   * Returns an error when the screen cannot be opened.
   */
  openSettings(): Promise<Result<void>>;
}
