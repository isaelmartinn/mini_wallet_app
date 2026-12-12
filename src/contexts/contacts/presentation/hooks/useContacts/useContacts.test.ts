import { renderHook, act } from '@testing-library/react-native';
import { useContacts } from './useContacts';
import { GetContactsUseCase } from '@contexts/contacts/application/use-cases/GetContactsUseCase/GetContactsUseCase';
import { OpenDeviceSettingsUseCase } from '@contexts/contacts/application/use-cases/OpenDeviceSettingsUseCase/OpenDeviceSettingsUseCase';
import { RequestContactsPermissionUseCase } from '@contexts/contacts/application/use-cases/RequestContactsPermissionUseCase/RequestContactsPermissionUseCase';
import { Contact } from '@contexts/contacts/domain/entities/Contact/Contact';
import { ContactsPermissionStatus } from '@contexts/contacts/domain/value-objects/ContactsPermissionStatus/ContactsPermissionStatus';
import { ContactsReadError } from '@contexts/contacts/domain/errors/ContactsReadError/ContactsReadError';
import { ContactsUnavailableError } from '@contexts/contacts/domain/errors/ContactsUnavailableError/ContactsUnavailableError';
import { DeviceSettingsUnavailableError } from '@contexts/contacts/domain/errors/DeviceSettingsUnavailableError/DeviceSettingsUnavailableError';
import { CONTACTS_MESSAGES } from '@contexts/contacts/presentation/messages/contactsMessages/contactsMessages';
import { Result } from '@shared/domain';

describe('useContacts', () => {
  let mockRequestPermissionUseCase: jest.Mocked<RequestContactsPermissionUseCase>;
  let mockGetContactsUseCase: jest.Mocked<GetContactsUseCase>;
  let mockOpenDeviceSettingsUseCase: jest.Mocked<OpenDeviceSettingsUseCase>;

  const renderContacts = (isAvailable = true) =>
    renderHook(() =>
      useContacts({
        requestPermissionUseCase: mockRequestPermissionUseCase,
        getContactsUseCase: mockGetContactsUseCase,
        openDeviceSettingsUseCase: mockOpenDeviceSettingsUseCase,
        isAvailable,
      }),
    );

  beforeEach(() => {
    mockRequestPermissionUseCase = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<RequestContactsPermissionUseCase>;

    mockGetContactsUseCase = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<GetContactsUseCase>;

    mockOpenDeviceSettingsUseCase = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<OpenDeviceSettingsUseCase>;
  });

  it('should initialize with default values', () => {
    const { result } = renderContacts();

    expect(result.current.contacts).toEqual([]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.settingsError).toBeNull();
    expect(result.current.permissionGranted).toBe(false);
    expect(result.current.permissionDenied).toBe(false);
    expect(result.current.canAskAgain).toBe(true);
    expect(result.current.isAvailable).toBe(true);
    expect(result.current.status).toBe('empty');
  });

  it('should return isAvailable as false when module is unavailable', () => {
    const { result } = renderContacts(false);

    expect(result.current.isAvailable).toBe(false);
  });

  it('should request permission successfully', async () => {
    const permissionStatus = new ContactsPermissionStatus(true, false);
    mockRequestPermissionUseCase.execute.mockResolvedValue(
      Result.ok(permissionStatus),
    );

    const { result } = renderContacts();

    let permissionGranted = false;
    await act(async () => {
      permissionGranted = await result.current.requestPermission();
    });

    expect(permissionGranted).toBe(true);
    expect(result.current.permissionGranted).toBe(true);
    expect(result.current.permissionDenied).toBe(false);
    expect(result.current.canAskAgain).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should handle permission denial', async () => {
    const permissionStatus = new ContactsPermissionStatus(false, true);
    mockRequestPermissionUseCase.execute.mockResolvedValue(
      Result.ok(permissionStatus),
    );

    const { result } = renderContacts();

    let permissionGranted = false;
    await act(async () => {
      permissionGranted = await result.current.requestPermission();
    });

    expect(permissionGranted).toBe(false);
    expect(result.current.permissionGranted).toBe(false);
    expect(result.current.permissionDenied).toBe(true);
    expect(result.current.error).toBe(CONTACTS_MESSAGES.permissionDenied);
  });

  it('should handle permission request error', async () => {
    const error = new ContactsUnavailableError();
    mockRequestPermissionUseCase.execute.mockResolvedValue(Result.fail(error));

    const { result } = renderContacts();

    let permissionGranted = false;
    await act(async () => {
      permissionGranted = await result.current.requestPermission();
    });

    expect(permissionGranted).toBe(false);
    expect(result.current.error).toBe(error.message);
    expect(result.current.permissionDenied).toBe(false);
  });

  it('should fetch contacts successfully', async () => {
    const contacts = [
      new Contact('1', 'John Doe', '+1234567890'),
      new Contact('2', 'Jane Doe', '+0987654321'),
    ];
    const permissionStatus = new ContactsPermissionStatus(true, false);

    mockRequestPermissionUseCase.execute.mockResolvedValue(
      Result.ok(permissionStatus),
    );
    mockGetContactsUseCase.execute.mockResolvedValue(Result.ok(contacts));

    const { result } = renderContacts();

    await act(async () => {
      await result.current.fetchContacts();
    });

    expect(result.current.contacts).toEqual(contacts);
    expect(result.current.error).toBeNull();
    expect(result.current.status).toBe('success');
  });

  it('should request permission before fetching contacts if not granted', async () => {
    const contacts = [new Contact('1', 'John Doe', '+1234567890')];
    const permissionStatus = new ContactsPermissionStatus(true, false);

    mockRequestPermissionUseCase.execute.mockResolvedValue(
      Result.ok(permissionStatus),
    );
    mockGetContactsUseCase.execute.mockResolvedValue(Result.ok(contacts));

    const { result } = renderContacts();

    await act(async () => {
      await result.current.fetchContacts();
    });

    expect(mockRequestPermissionUseCase.execute).toHaveBeenCalled();
    expect(mockGetContactsUseCase.execute).toHaveBeenCalled();
  });

  it('should not read contacts when permission is denied', async () => {
    mockRequestPermissionUseCase.execute.mockResolvedValue(
      Result.ok(new ContactsPermissionStatus(false, false)),
    );

    const { result } = renderContacts();

    await act(async () => {
      await result.current.fetchContacts();
    });

    expect(mockGetContactsUseCase.execute).not.toHaveBeenCalled();
    expect(result.current.permissionDenied).toBe(true);
    expect(result.current.contacts).toEqual([]);
  });

  it('should expose the read error and clear contacts when reading fails', async () => {
    mockRequestPermissionUseCase.execute.mockResolvedValue(
      Result.ok(new ContactsPermissionStatus(true, false)),
    );
    mockGetContactsUseCase.execute.mockResolvedValue(
      Result.fail(new ContactsReadError()),
    );

    const { result } = renderContacts();

    await act(async () => {
      await result.current.fetchContacts();
    });

    expect(result.current.error).toBe(CONTACTS_MESSAGES.readFailed);
    expect(result.current.contacts).toEqual([]);
    expect(result.current.permissionDenied).toBe(false);
    expect(result.current.status).toBe('error');
  });

  it('should not call use cases and report unavailability when module is missing', async () => {
    const { result } = renderContacts(false);

    await act(async () => {
      await result.current.fetchContacts();
    });

    expect(mockRequestPermissionUseCase.execute).not.toHaveBeenCalled();
    expect(mockGetContactsUseCase.execute).not.toHaveBeenCalled();
    expect(result.current.error).toBe(CONTACTS_MESSAGES.unavailable);
    expect(result.current.status).toBe('error');
  });

  it('should reset state', () => {
    const { result } = renderContacts();

    act(() => {
      result.current.reset();
    });

    expect(result.current.contacts).toEqual([]);
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.permissionDenied).toBe(false);
    expect(result.current.canAskAgain).toBe(true);
  });

  it('should clear the denied state on reset', async () => {
    mockRequestPermissionUseCase.execute.mockResolvedValue(
      Result.ok(new ContactsPermissionStatus(false, true)),
    );

    const { result } = renderContacts();

    await act(async () => {
      await result.current.requestPermission();
    });
    expect(result.current.permissionDenied).toBe(true);

    act(() => {
      result.current.reset();
    });

    expect(result.current.permissionDenied).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should open device settings through the use case', async () => {
    mockOpenDeviceSettingsUseCase.execute.mockResolvedValue(
      Result.ok<void>(undefined),
    );

    const { result } = renderContacts();

    let opened: Result<void> | undefined;
    await act(async () => {
      opened = await result.current.openSettings();
    });

    expect(mockOpenDeviceSettingsUseCase.execute).toHaveBeenCalledTimes(1);
    expect(opened?.isOk()).toBe(true);
    expect(result.current.settingsError).toBeNull();
  });

  it('should return the failure when device settings cannot be opened', async () => {
    const error = new DeviceSettingsUnavailableError();
    mockOpenDeviceSettingsUseCase.execute.mockResolvedValue(Result.fail(error));

    const { result } = renderContacts();

    let opened: Result<void> | undefined;
    await act(async () => {
      opened = await result.current.openSettings();
    });

    expect(opened?.isFail()).toBe(true);
    expect(opened?.error).toBe(error);
  });

  it('should expose a settings error when device settings cannot be opened', async () => {
    mockOpenDeviceSettingsUseCase.execute.mockResolvedValue(
      Result.fail(new DeviceSettingsUnavailableError()),
    );

    const { result } = renderContacts();

    await act(async () => {
      await result.current.openSettings();
    });

    expect(result.current.settingsError).toBe(
      CONTACTS_MESSAGES.settingsUnavailable,
    );
  });

  it('should clear the settings error when device settings open again', async () => {
    mockOpenDeviceSettingsUseCase.execute
      .mockResolvedValueOnce(Result.fail(new DeviceSettingsUnavailableError()))
      .mockResolvedValueOnce(Result.ok<void>(undefined));

    const { result } = renderContacts();

    await act(async () => {
      await result.current.openSettings();
    });
    expect(result.current.settingsError).not.toBeNull();

    await act(async () => {
      await result.current.openSettings();
    });
    expect(result.current.settingsError).toBeNull();
  });

  it('should clear the settings error on reset', async () => {
    mockOpenDeviceSettingsUseCase.execute.mockResolvedValue(
      Result.fail(new DeviceSettingsUnavailableError()),
    );

    const { result } = renderContacts();

    await act(async () => {
      await result.current.openSettings();
    });
    expect(result.current.settingsError).not.toBeNull();

    act(() => {
      result.current.reset();
    });

    expect(result.current.settingsError).toBeNull();
  });

  it('should clear the settings error on demand', async () => {
    mockOpenDeviceSettingsUseCase.execute.mockResolvedValue(
      Result.fail(new DeviceSettingsUnavailableError()),
    );

    const { result } = renderContacts();

    await act(async () => {
      await result.current.openSettings();
    });
    expect(result.current.settingsError).not.toBeNull();

    act(() => {
      result.current.clearSettingsError();
    });

    expect(result.current.settingsError).toBeNull();
  });

  it('should report loading while contacts are being read', async () => {
    mockRequestPermissionUseCase.execute.mockResolvedValue(
      Result.ok(new ContactsPermissionStatus(true, false)),
    );
    let resolveContacts: (value: Result<Contact[]>) => void = () => undefined;
    mockGetContactsUseCase.execute.mockReturnValue(
      new Promise(resolve => {
        resolveContacts = resolve;
      }),
    );

    const { result } = renderContacts();

    let pending: Promise<void> = Promise.resolve();
    await act(async () => {
      pending = result.current.fetchContacts();
    });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.status).toBe('loading');

    await act(async () => {
      resolveContacts(Result.ok([new Contact('1', 'John Doe', '+1234567890')]));
      await pending;
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.status).toBe('success');
  });

  it('should report empty when reading succeeds without contacts', async () => {
    mockRequestPermissionUseCase.execute.mockResolvedValue(
      Result.ok(new ContactsPermissionStatus(true, false)),
    );
    mockGetContactsUseCase.execute.mockResolvedValue(Result.ok([]));

    const { result } = renderContacts();

    await act(async () => {
      await result.current.fetchContacts();
    });

    expect(result.current.contacts).toEqual([]);
    expect(result.current.error).toBeNull();
    expect(result.current.status).toBe('empty');
  });

  it('should return error when module is unavailable', async () => {
    const { result } = renderContacts(false);

    let permissionGranted = false;
    await act(async () => {
      permissionGranted = await result.current.requestPermission();
    });

    expect(permissionGranted).toBe(false);
    expect(result.current.error).toBe(
      'El módulo de contactos no está disponible',
    );
  });
});
