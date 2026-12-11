import { OpenDeviceSettingsUseCase } from './OpenDeviceSettingsUseCase';
import { DeviceSettingsUnavailableError } from '@contexts/contacts/domain/errors/DeviceSettingsUnavailableError/DeviceSettingsUnavailableError';
import { IDeviceSettingsRepository } from '@contexts/contacts/domain/repositories/IDeviceSettingsRepository/IDeviceSettingsRepository';
import { Result } from '@shared/domain';

describe('OpenDeviceSettingsUseCase', () => {
  let useCase: OpenDeviceSettingsUseCase;
  let mockRepository: jest.Mocked<IDeviceSettingsRepository>;

  beforeEach(() => {
    mockRepository = {
      openSettings: jest.fn(),
    };
    useCase = new OpenDeviceSettingsUseCase(mockRepository);
  });

  it('should return ok when repository opens the settings', async () => {
    mockRepository.openSettings.mockResolvedValue(Result.ok<void>(undefined));

    const result = await useCase.execute();

    expect(result.isOk()).toBe(true);
  });

  it('should return error when repository fails', async () => {
    const error = new DeviceSettingsUnavailableError();
    mockRepository.openSettings.mockResolvedValue(Result.fail(error));

    const result = await useCase.execute();

    expect(result.isFail()).toBe(true);
    expect(result.error).toEqual(error);
  });

  it('should call repository openSettings method', async () => {
    mockRepository.openSettings.mockResolvedValue(Result.ok<void>(undefined));

    await useCase.execute();

    expect(mockRepository.openSettings).toHaveBeenCalledTimes(1);
  });
});
