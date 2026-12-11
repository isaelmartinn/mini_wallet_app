import { LinkingDeviceSettingsRepository } from '@contexts/contacts/infrastructure/repositories/LinkingDeviceSettingsRepository/LinkingDeviceSettingsRepository';
import { NativeContactsRepository } from '@contexts/contacts/infrastructure/repositories/NativeContactsRepository/NativeContactsRepository';
import { GetContactsUseCase } from '@contexts/contacts/application/use-cases/GetContactsUseCase/GetContactsUseCase';
import { OpenDeviceSettingsUseCase } from '@contexts/contacts/application/use-cases/OpenDeviceSettingsUseCase/OpenDeviceSettingsUseCase';
import { RequestContactsPermissionUseCase } from '@contexts/contacts/application/use-cases/RequestContactsPermissionUseCase/RequestContactsPermissionUseCase';

/**
 * Contacts context provider.
 * Provides dependency injection for contacts-related use cases and repositories.
 */
const repository = new NativeContactsRepository();
const deviceSettingsRepository = new LinkingDeviceSettingsRepository();

export const ContactsProvider = {
  repository,
  deviceSettingsRepository,
  requestPermissionUseCase: new RequestContactsPermissionUseCase(repository),
  getContactsUseCase: new GetContactsUseCase(repository),
  openDeviceSettingsUseCase: new OpenDeviceSettingsUseCase(
    deviceSettingsRepository,
  ),
  get isAvailable(): boolean {
    return repository.isAvailable();
  },
};
