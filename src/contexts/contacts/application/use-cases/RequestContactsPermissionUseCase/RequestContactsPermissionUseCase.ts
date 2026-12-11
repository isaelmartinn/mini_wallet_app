import type { Result } from '@shared/domain';
import type { ContactsPermissionStatus } from '@contexts/contacts/domain/value-objects/ContactsPermissionStatus/ContactsPermissionStatus';
import type { IContactsRepository } from '@contexts/contacts/domain/repositories/IContactsRepository/IContactsRepository';

/**
 * RequestContactsPermissionUseCase
 * Orchestrates the request for contacts permission.
 */
export class RequestContactsPermissionUseCase {
  constructor(private readonly repository: IContactsRepository) {}

  async execute(): Promise<Result<ContactsPermissionStatus>> {
    return this.repository.requestPermission();
  }
}
