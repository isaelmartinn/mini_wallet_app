import { NativeModules } from 'react-native';
import { NativeContactsRepository } from './NativeContactsRepository';
import { ContactsReadError } from '@contexts/contacts/domain/errors/ContactsReadError/ContactsReadError';
import { ContactsUnavailableError } from '@contexts/contacts/domain/errors/ContactsUnavailableError/ContactsUnavailableError';

jest.mock('react-native', () => ({
  NativeModules: {
    ContactsModule: null,
  },
}));

const setContactsModule = (contactsModule: unknown): void => {
  (NativeModules as Record<string, unknown>).ContactsModule = contactsModule;
};

describe('NativeContactsRepository', () => {
  let repository: NativeContactsRepository;

  beforeEach(() => {
    repository = new NativeContactsRepository();
    jest.clearAllMocks();
  });

  describe('isAvailable', () => {
    it('should return false when ContactsModule is not available', () => {
      setContactsModule(null);
      expect(repository.isAvailable()).toBe(false);
    });

    it('should return true when ContactsModule is available', () => {
      setContactsModule({ requestPermission: jest.fn() });
      expect(repository.isAvailable()).toBe(true);
    });
  });

  describe('requestPermission', () => {
    it('should return ContactsUnavailableError when module is not available', async () => {
      setContactsModule(null);
      const result = await repository.requestPermission();

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(ContactsUnavailableError);
    });

    it('should return permission status when module is available', async () => {
      const mockPermissionStatus = { granted: true, canAskAgain: false };
      setContactsModule({
        requestPermission: jest.fn().mockResolvedValue(mockPermissionStatus),
      });

      const result = await repository.requestPermission();

      expect(result.isOk()).toBe(true);
      expect(result.value?.granted).toBe(true);
      expect(result.value?.canAskAgain).toBe(false);
    });

    it('should return denied status gracefully on error and log it', async () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
      setContactsModule({
        requestPermission: jest
          .fn()
          .mockRejectedValue(new Error('Native error')),
      });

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
      setContactsModule(null);
      const result = await repository.getContacts();

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(ContactsUnavailableError);
    });

    it('should return contacts when module is available', async () => {
      const mockContacts = [
        { id: '1', name: 'John Doe', phoneNumber: '+1234567890' },
        { id: '2', name: 'Jane Doe', phoneNumber: '+0987654321' },
      ];
      setContactsModule({
        getContacts: jest.fn().mockResolvedValue(mockContacts),
      });

      const result = await repository.getContacts();

      expect(result.isOk()).toBe(true);
      expect(result.value).toHaveLength(2);
      expect(result.value?.[0].name).toBe('John Doe');
      expect(result.value?.[1].phoneNumber).toBe('+0987654321');
    });

    it('should return ContactsReadError and log the original error when getContacts fails', async () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const nativeError = new Error('Permission denied');
      setContactsModule({
        getContacts: jest.fn().mockRejectedValue(nativeError),
      });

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
