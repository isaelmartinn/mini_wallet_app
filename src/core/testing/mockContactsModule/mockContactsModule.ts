import { NativeModules } from 'react-native';

export interface ContactsModuleMock {
  requestPermission: jest.Mock;
  getContacts: jest.Mock;
}

export const mockContactsModule = (): ContactsModuleMock => {
  const contactsModule: ContactsModuleMock = {
    requestPermission: jest.fn(),
    getContacts: jest.fn(),
  };

  (NativeModules as Record<string, unknown>).ContactsModule = contactsModule;

  return contactsModule;
};
