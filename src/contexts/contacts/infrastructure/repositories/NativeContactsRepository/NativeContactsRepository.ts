import { NativeModules } from 'react-native';
import { Result } from '@shared/domain';
import { Contact } from '@contexts/contacts/domain/entities/Contact/Contact';
import { ContactsPermissionStatus } from '@contexts/contacts/domain/value-objects/ContactsPermissionStatus/ContactsPermissionStatus';
import { ContactsReadError } from '@contexts/contacts/domain/errors/ContactsReadError/ContactsReadError';
import { ContactsUnavailableError } from '@contexts/contacts/domain/errors/ContactsUnavailableError/ContactsUnavailableError';
import { type IContactsRepository } from '@contexts/contacts/domain/repositories/IContactsRepository/IContactsRepository';

interface ContactsModuleContract {
  requestPermission(): Promise<{ granted: boolean; canAskAgain: boolean }>;
  getContacts(): Promise<{ id: string; name: string; phoneNumber: string }[]>;
}

const getContactsModule = (): ContactsModuleContract | null =>
  (NativeModules.ContactsModule as ContactsModuleContract | undefined) ?? null;

const errorName = (error: unknown): string =>
  error instanceof Error ? error.name : 'UnknownError';

/**
 * NativeContactsRepository
 * Adapter that implements IContactsRepository using React Native's NativeModules.
 * Handles graceful degradation when the native module is unavailable.
 */
export class NativeContactsRepository implements IContactsRepository {
  isAvailable(): boolean {
    return getContactsModule() !== null;
  }

  async requestPermission(): Promise<Result<ContactsPermissionStatus>> {
    try {
      const contactsModule = getContactsModule();
      if (!contactsModule) {
        return Result.fail(
          new ContactsUnavailableError(
            'ContactsModule is not available. Make sure native module is properly linked.',
          ),
        );
      }

      const result = await contactsModule.requestPermission();
      return Result.ok(ContactsPermissionStatus.fromDTO(result));
    } catch (error) {
      console.warn('[contacts] requestPermission failed', errorName(error));
      return Result.ok(new ContactsPermissionStatus(false, false));
    }
  }

  async getContacts(): Promise<Result<Contact[]>> {
    try {
      const contactsModule = getContactsModule();
      if (!contactsModule) {
        return Result.fail(
          new ContactsUnavailableError(
            'ContactsModule is not available. Make sure native module is properly linked.',
          ),
        );
      }

      const contacts = await contactsModule.getContacts();
      return Result.ok(contacts.map(dto => Contact.fromDTO(dto)));
    } catch (error) {
      console.warn('[contacts] getContacts failed', errorName(error));
      return Result.fail(new ContactsReadError());
    }
  }
}
