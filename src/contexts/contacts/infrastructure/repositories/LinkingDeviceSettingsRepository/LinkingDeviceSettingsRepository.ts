import { Linking, Platform } from 'react-native';
import { Result } from '@shared/domain';
import { DeviceSettingsUnavailableError } from '@contexts/contacts/domain/errors/DeviceSettingsUnavailableError/DeviceSettingsUnavailableError';
import { type IDeviceSettingsRepository } from '@contexts/contacts/domain/repositories/IDeviceSettingsRepository/IDeviceSettingsRepository';

/**
 * LinkingDeviceSettingsRepository
 * Adapter that implements IDeviceSettingsRepository using React Native's Linking.
 */
export class LinkingDeviceSettingsRepository
  implements IDeviceSettingsRepository
{
  async openSettings(): Promise<Result<void>> {
    try {
      if (Platform.OS === 'ios') {
        const canOpenAppSettings = await Linking.canOpenURL('app-settings:');

        if (canOpenAppSettings) {
          await Linking.openURL('app-settings:');
        } else {
          console.warn(
            'app-settings: not available, falling back to openSettings()',
          );
          await Linking.openSettings();
        }
        return Result.ok<void>(undefined);
      }

      if (Platform.OS === 'android') {
        await Linking.openSettings();
        return Result.ok<void>(undefined);
      }

      console.warn('openSettings is not supported on this platform');
      return Result.fail(new DeviceSettingsUnavailableError());
    } catch (error) {
      console.error('[contacts] openSettings failed', Platform.OS, error);

      if (Platform.OS === 'android') {
        return Result.fail(new DeviceSettingsUnavailableError());
      }

      try {
        await Linking.openSettings();
        return Result.ok<void>(undefined);
      } catch {
        return Result.fail(new DeviceSettingsUnavailableError());
      }
    }
  }
}
