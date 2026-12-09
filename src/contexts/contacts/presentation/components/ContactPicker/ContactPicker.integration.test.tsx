import React from 'react';
import { NativeModules } from 'react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { ContactPicker } from './ContactPicker';

type NativeModulesRecord = Record<string, unknown>;

interface ContactsModuleMock {
  requestPermission: jest.Mock;
  getContacts: jest.Mock;
}

const nativeModules = NativeModules as NativeModulesRecord;

describe('ContactPicker integration (real DI, repository and use cases)', () => {
  let contactsModule: ContactsModuleMock;
  const onClose = jest.fn();
  const onSelectContact = jest.fn();

  const renderPicker = (): ReturnType<typeof render> =>
    render(
      <ContactPicker
        visible={true}
        onClose={onClose}
        onSelectContact={onSelectContact}
      />,
    );

  beforeEach(() => {
    jest.clearAllMocks();
    contactsModule = {
      requestPermission: jest.fn(),
      getContacts: jest.fn(),
    };
    nativeModules.ContactsModule = contactsModule;
  });

  afterEach(() => {
    delete nativeModules.ContactsModule;
  });

  it('shows the device contacts when permission is granted and selects one', async () => {
    contactsModule.requestPermission.mockResolvedValue({
      granted: true,
      canAskAgain: false,
    });
    contactsModule.getContacts.mockResolvedValue([
      { id: '1', name: 'Ana', phoneNumber: '+525512345678' },
      { id: '2', name: 'Luis', phoneNumber: '+525587654321' },
    ]);

    const { findByText, getByText } = renderPicker();

    expect(await findByText('Ana')).toBeTruthy();
    expect(getByText('Luis')).toBeTruthy();

    fireEvent.press(getByText('Ana'));

    expect(onSelectContact).toHaveBeenCalledWith(
      expect.objectContaining({ id: '1', name: 'Ana' }),
    );
    expect(onClose).toHaveBeenCalled();
  });

  it('shows the manual fallback when permission is denied and never reads contacts', async () => {
    contactsModule.requestPermission.mockResolvedValue({
      granted: false,
      canAskAgain: false,
    });

    const { findByText, getByText, queryByText } = renderPicker();

    expect(await findByText('Permiso de contactos denegado')).toBeTruthy();
    expect(getByText('Abrir Configuración')).toBeTruthy();

    fireEvent.press(getByText('Ingresar manualmente'));

    expect(onClose).toHaveBeenCalled();
    expect(contactsModule.getContacts).not.toHaveBeenCalled();
    expect(queryByText('Ana')).toBeNull();
  });

  it('renders nothing and does not crash when the native module is missing', async () => {
    delete nativeModules.ContactsModule;

    const { queryByText } = renderPicker();

    expect(queryByText('Seleccionar contacto')).toBeNull();
    await waitFor(() => {
      expect(queryByText('Permiso de contactos denegado')).toBeNull();
    });
  });

  it('shows the empty state when reading contacts fails without crashing', async () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
    contactsModule.requestPermission.mockResolvedValue({
      granted: true,
      canAskAgain: true,
    });
    contactsModule.getContacts.mockRejectedValue(new Error('read failed'));

    const { findByText } = renderPicker();

    expect(await findByText('No hay contactos disponibles')).toBeTruthy();
    expect(warnSpy).toHaveBeenCalledWith(
      '[contacts] getContacts failed',
      expect.any(Error),
    );
    warnSpy.mockRestore();
  });
});
