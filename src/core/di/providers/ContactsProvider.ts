import {
  LinkingDeviceSettingsRepository,
  NativeContactsRepository,
} from '@contexts/contacts/infrastructure';
import {
  GetContactsUseCase,
  OpenDeviceSettingsUseCase,
  RequestContactsPermissionUseCase,
} from '@contexts/contacts/application';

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
