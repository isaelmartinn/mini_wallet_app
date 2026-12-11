import type { Result } from '@shared/domain';
import type { Contact } from '@contexts/contacts/domain/entities/Contact/Contact';
import type { IContactsRepository } from '@contexts/contacts/domain/repositories/IContactsRepository/IContactsRepository';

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
