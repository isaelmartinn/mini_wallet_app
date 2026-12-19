export interface ContactsModuleMock {
  requestPermission: jest.Mock;
  getContacts: jest.Mock;
}

const state: { current: ContactsModuleMock | null } = { current: null };

/**
 * Replaces the TurboModule spec in Jest (see jest.setup.js).
 * The default export is read on every access, so tests can swap the module at any time.
 */
export const contactsSpecMock = {
  __esModule: true,
  get default(): ContactsModuleMock | null {
    return state.current;
  },
};

export const mockContactsModule = (): ContactsModuleMock => {
  const contactsModule: ContactsModuleMock = {
    requestPermission: jest.fn(),
    getContacts: jest.fn(),
  };

  state.current = contactsModule;

  return contactsModule;
};

export const unmockContactsModule = (): void => {
  state.current = null;
};
