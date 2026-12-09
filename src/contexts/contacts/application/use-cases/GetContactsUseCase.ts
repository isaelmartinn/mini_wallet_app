import type { Result } from '@shared/domain/result';
import type { Contact, IContactsRepository } from '@contexts/contacts/domain';

/**
 * GetContactsUseCase
 * Orchestrates the retrieval of contacts.
 */
export class GetContactsUseCase {
  constructor(private readonly repository: IContactsRepository) {}

  async execute(): Promise<Result<Contact[]>> {
    return this.repository.getContacts();
  }
}
