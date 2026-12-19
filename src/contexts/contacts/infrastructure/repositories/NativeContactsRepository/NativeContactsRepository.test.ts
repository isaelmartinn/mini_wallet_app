import { NativeContactsRepository } from './NativeContactsRepository';
import { ContactsReadError } from '@contexts/contacts/domain/errors/ContactsReadError/ContactsReadError';
import { ContactsUnavailableError } from '@contexts/contacts/domain/errors/ContactsUnavailableError/ContactsUnavailableError';
import {
  mockContactsModule,
  unmockContactsModule,
} from '@core/testing/mockContactsModule/mockContactsModule';

describe('NativeContactsRepository', () => {
  let repository: NativeContactsRepository;

  beforeEach(() => {
    repository = new NativeContactsRepository();
    jest.clearAllMocks();
  });

  afterEach(() => {
    unmockContactsModule();
  });

  describe('isAvailable', () => {
    it('should return false when ContactsModule is not available', () => {
      unmockContactsModule();
      expect(repository.isAvailable()).toBe(false);
    });

    it('should return true when ContactsModule is available', () => {
      mockContactsModule();
      expect(repository.isAvailable()).toBe(true);
    });
  });

  describe('requestPermission', () => {
    it('should return ContactsUnavailableError when module is not available', async () => {
      unmockContactsModule();
      const result = await repository.requestPermission();

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(ContactsUnavailableError);
    });

    it('should return permission status when module is available', async () => {
      const contactsModule = mockContactsModule();
      contactsModule.requestPermission.mockResolvedValue({
        granted: true,
        canAskAgain: false,
      });

      const result = await repository.requestPermission();

      expect(result.isOk()).toBe(true);
      expect(result.value?.granted).toBe(true);
      expect(result.value?.canAskAgain).toBe(false);
    });

    it('should return denied status gracefully on error and log it', async () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const contactsModule = mockContactsModule();
      contactsModule.requestPermission.mockRejectedValue(
        new Error('Native error'),
      );

      const result = await repository.requestPermission();

      expect(result.isOk()).toBe(true);
      expect(result.value?.granted).toBe(false);
      expect(result.value?.canAskAgain).toBe(false);
      expect(warnSpy).toHaveBeenCalledWith(
        '[contacts] requestPermission failed',
        'Error',
      );
      warnSpy.mockRestore();
    });
  });

  describe('getContacts', () => {
    it('should return ContactsUnavailableError when module is not available', async () => {
      unmockContactsModule();
      const result = await repository.getContacts();

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(ContactsUnavailableError);
    });

    it('should return contacts when module is available', async () => {
      const mockContacts = [
        { id: '1', name: 'John Doe', phoneNumber: '+1234567890' },
        { id: '2', name: 'Jane Doe', phoneNumber: '+0987654321' },
      ];
      const contactsModule = mockContactsModule();
      contactsModule.getContacts.mockResolvedValue(mockContacts);

      const result = await repository.getContacts();

      expect(result.isOk()).toBe(true);
      expect(result.value).toHaveLength(2);
      expect(result.value?.[0].name).toBe('John Doe');
      expect(result.value?.[1].phoneNumber).toBe('+0987654321');
    });

    it('should return ContactsReadError and log the original error when getContacts fails', async () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const contactsModule = mockContactsModule();
      contactsModule.getContacts.mockRejectedValue(
        new Error('Permission denied'),
      );

      const result = await repository.getContacts();

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(ContactsReadError);
      expect(warnSpy).toHaveBeenCalledWith(
        '[contacts] getContacts failed',
        'Error',
      );
      warnSpy.mockRestore();
    });
  });
});
