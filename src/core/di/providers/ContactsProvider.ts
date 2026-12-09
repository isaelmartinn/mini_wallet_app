import { NativeContactsRepository } from '@contexts/contacts/infrastructure';
import {
  GetContactsUseCase,
  RequestContactsPermissionUseCase,
} from '@contexts/contacts/application';

/**
 * Contacts context provider.
 * Provides dependency injection for contacts-related use cases and repositories.
 */
const repository = new NativeContactsRepository();

export const ContactsProvider = {
  repository,
  requestPermissionUseCase: new RequestContactsPermissionUseCase(repository),
  getContactsUseCase: new GetContactsUseCase(repository),
  get isAvailable(): boolean {
    return repository.isAvailable();
  },
};
