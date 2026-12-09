import type { Result } from '@shared/domain/result';
import type {
  ContactsPermissionStatus,
  IContactsRepository,
} from '@contexts/contacts/domain';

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
