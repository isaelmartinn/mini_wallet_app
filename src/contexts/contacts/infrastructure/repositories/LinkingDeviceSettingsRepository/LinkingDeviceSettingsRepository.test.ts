import { Linking, Platform } from 'react-native';
import { LinkingDeviceSettingsRepository } from './LinkingDeviceSettingsRepository';
import { DeviceSettingsUnavailableError } from '@contexts/contacts/domain/errors/DeviceSettingsUnavailableError/DeviceSettingsUnavailableError';

jest.mock('react-native/Libraries/Linking/Linking', () => ({
  __esModule: true,
  default: {
    openSettings: jest.fn(),
    openURL: jest.fn(),
    canOpenURL: jest.fn(),
  },
}));

describe('LinkingDeviceSettingsRepository', () => {
  let repository: LinkingDeviceSettingsRepository;

  beforeEach(() => {
    repository = new LinkingDeviceSettingsRepository();
    jest.clearAllMocks();
  });

  describe('openSettings', () => {
    it('should call Linking.openURL with app-settings on iOS when available', async () => {
      Platform.OS = 'ios';
      (Linking.canOpenURL as jest.Mock).mockResolvedValue(true);
      (Linking.openURL as jest.Mock).mockResolvedValue(undefined);

      const result = await repository.openSettings();

      expect(Linking.canOpenURL).toHaveBeenCalledWith('app-settings:');
      expect(Linking.openURL).toHaveBeenCalledWith('app-settings:');
      expect(result.isOk()).toBe(true);
    });

    it('should fallback to openSettings on iOS when app-settings is not available', async () => {
      Platform.OS = 'ios';
      (Linking.canOpenURL as jest.Mock).mockResolvedValue(false);
      (Linking.openSettings as jest.Mock).mockResolvedValue(undefined);

      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      const result = await repository.openSettings();

      expect(Linking.canOpenURL).toHaveBeenCalledWith('app-settings:');
      expect(Linking.openSettings).toHaveBeenCalledTimes(1);
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        'app-settings: not available, falling back to openSettings()',
      );
      expect(result.isOk()).toBe(true);

      consoleWarnSpy.mockRestore();
    });

    it('should call Linking.openSettings on Android', async () => {
      Platform.OS = 'android';
      (Linking.openSettings as jest.Mock).mockResolvedValue(undefined);

      const result = await repository.openSettings();

      expect(Linking.openSettings).toHaveBeenCalledTimes(1);
      expect(result.isOk()).toBe(true);
    });

    it('should not retry Linking.openSettings on Android when it fails', async () => {
      Platform.OS = 'android';
      const error = new Error('Failed to open settings');
      (Linking.openSettings as jest.Mock).mockRejectedValue(error);

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = await repository.openSettings();

      expect(Linking.openSettings).toHaveBeenCalledTimes(1);
      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(DeviceSettingsUnavailableError);

      consoleErrorSpy.mockRestore();
    });

    it('should handle errors gracefully with fallback', async () => {
      Platform.OS = 'ios';
      const error = new Error('Failed to open settings');
      (Linking.canOpenURL as jest.Mock).mockRejectedValue(error);
      (Linking.openSettings as jest.Mock).mockResolvedValue(undefined);

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = await repository.openSettings();

      expect(result.isOk()).toBe(true);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[contacts] openSettings failed',
        'ios',
        error,
      );
      expect(Linking.openSettings).toHaveBeenCalledTimes(1);

      consoleErrorSpy.mockRestore();
    });

    it('should return DeviceSettingsUnavailableError when both primary and fallback fail', async () => {
      Platform.OS = 'ios';
      const error = new Error('Failed to open settings');
      (Linking.canOpenURL as jest.Mock).mockRejectedValue(error);
      (Linking.openSettings as jest.Mock).mockRejectedValue(error);

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = await repository.openSettings();

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(DeviceSettingsUnavailableError);
      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[contacts] openSettings failed',
        'ios',
        error,
      );

      consoleErrorSpy.mockRestore();
    });

    it('should return DeviceSettingsUnavailableError on unsupported platforms', async () => {
      Platform.OS = 'web' as typeof Platform.OS;

      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      const result = await repository.openSettings();

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(DeviceSettingsUnavailableError);
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        'openSettings is not supported on this platform',
      );

      consoleWarnSpy.mockRestore();
    });
  });
});
