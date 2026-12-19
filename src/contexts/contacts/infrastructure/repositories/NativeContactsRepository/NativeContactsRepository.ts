import { Result } from '@shared/domain';
import { Contact } from '@contexts/contacts/domain/entities/Contact/Contact';
import { ContactsPermissionStatus } from '@contexts/contacts/domain/value-objects/ContactsPermissionStatus/ContactsPermissionStatus';
import { ContactsReadError } from '@contexts/contacts/domain/errors/ContactsReadError/ContactsReadError';
import { ContactsUnavailableError } from '@contexts/contacts/domain/errors/ContactsUnavailableError/ContactsUnavailableError';
import { type IContactsRepository } from '@contexts/contacts/domain/repositories/IContactsRepository/IContactsRepository';
import NativeContacts from '@contexts/contacts/infrastructure/native/NativeContacts/NativeContacts';

const errorName = (error: unknown): string =>
  error instanceof Error ? error.name : 'UnknownError';

/**
 * NativeContactsRepository
 * Adapter that implements IContactsRepository using the typed ContactsModule TurboModule.
 * Handles graceful degradation when the native module is unavailable.
 */
export class NativeContactsRepository implements IContactsRepository {
  isAvailable(): boolean {
    return NativeContacts !== null;
  }

  async requestPermission(): Promise<Result<ContactsPermissionStatus>> {
    try {
      if (!NativeContacts) {
        return Result.fail(
          new ContactsUnavailableError(
            'ContactsModule is not available. Make sure native module is properly linked.',
          ),
        );
      }

      const result = await NativeContacts.requestPermission();
      return Result.ok(ContactsPermissionStatus.fromDTO(result));
    } catch (error) {
      console.warn('[contacts] requestPermission failed', errorName(error));
      return Result.ok(new ContactsPermissionStatus(false, false));
    }
  }

  async getContacts(): Promise<Result<Contact[]>> {
    try {
      if (!NativeContacts) {
        return Result.fail(
          new ContactsUnavailableError(
            'ContactsModule is not available. Make sure native module is properly linked.',
          ),
        );
      }

      const contacts = await NativeContacts.getContacts();
      return Result.ok(contacts.map(dto => Contact.fromDTO(dto)));
    } catch (error) {
      console.warn('[contacts] getContacts failed', errorName(error));
      return Result.fail(new ContactsReadError());
    }
  }
}
