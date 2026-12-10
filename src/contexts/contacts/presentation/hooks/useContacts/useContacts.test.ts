import { renderHook, act } from '@testing-library/react-native';
import { useContacts } from './useContacts';
import {
  GetContactsUseCase,
  OpenDeviceSettingsUseCase,
  RequestContactsPermissionUseCase,
} from '@contexts/contacts/application';
import {
  Contact,
  ContactsPermissionStatus,
  ContactsReadError,
  ContactsUnavailableError,
  DeviceSettingsUnavailableError,
} from '@contexts/contacts/domain';
import { CONTACTS_MESSAGES } from '@contexts/contacts/presentation/messages';
import { Result } from '@shared/domain/result';

describe('useContacts', () => {
  let mockRequestPermissionUseCase: jest.Mocked<RequestContactsPermissionUseCase>;
  let mockGetContactsUseCase: jest.Mocked<GetContactsUseCase>;
  let mockOpenDeviceSettingsUseCase: jest.Mocked<OpenDeviceSettingsUseCase>;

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
    const { result } = renderHook(() =>
      useContacts(
        mockRequestPermissionUseCase,
        mockGetContactsUseCase,
        true,
        mockOpenDeviceSettingsUseCase,
      ),
    );

    expect(result.current.contacts).toEqual([]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.permissionGranted).toBe(false);
    expect(result.current.permissionDenied).toBe(false);
    expect(result.current.canAskAgain).toBe(true);
    expect(result.current.isAvailable).toBe(true);
    expect(result.current.status).toBe('empty');
  });

  it('should return isAvailable as false when module is unavailable', () => {
    const { result } = renderHook(() =>
      useContacts(
        mockRequestPermissionUseCase,
        mockGetContactsUseCase,
        false,
        mockOpenDeviceSettingsUseCase,
      ),
    );

    expect(result.current.isAvailable).toBe(false);
  });

  it('should request permission successfully', async () => {
    const permissionStatus = new ContactsPermissionStatus(true, false);
    mockRequestPermissionUseCase.execute.mockResolvedValue(
      Result.ok(permissionStatus),
    );

    const { result } = renderHook(() =>
      useContacts(
        mockRequestPermissionUseCase,
        mockGetContactsUseCase,
        true,
        mockOpenDeviceSettingsUseCase,
      ),
    );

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

    const { result } = renderHook(() =>
      useContacts(
        mockRequestPermissionUseCase,
        mockGetContactsUseCase,
        true,
        mockOpenDeviceSettingsUseCase,
      ),
    );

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

    const { result } = renderHook(() =>
      useContacts(
        mockRequestPermissionUseCase,
        mockGetContactsUseCase,
        true,
        mockOpenDeviceSettingsUseCase,
      ),
    );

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

    const { result } = renderHook(() =>
      useContacts(
        mockRequestPermissionUseCase,
        mockGetContactsUseCase,
        true,
        mockOpenDeviceSettingsUseCase,
      ),
    );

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

    const { result } = renderHook(() =>
      useContacts(
        mockRequestPermissionUseCase,
        mockGetContactsUseCase,
        true,
        mockOpenDeviceSettingsUseCase,
      ),
    );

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

    const { result } = renderHook(() =>
      useContacts(
        mockRequestPermissionUseCase,
        mockGetContactsUseCase,
        true,
        mockOpenDeviceSettingsUseCase,
      ),
    );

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

    const { result } = renderHook(() =>
      useContacts(
        mockRequestPermissionUseCase,
        mockGetContactsUseCase,
        true,
        mockOpenDeviceSettingsUseCase,
      ),
    );

    await act(async () => {
      await result.current.fetchContacts();
    });

    expect(result.current.error).toBe(CONTACTS_MESSAGES.readFailed);
    expect(result.current.contacts).toEqual([]);
    expect(result.current.permissionDenied).toBe(false);
    expect(result.current.status).toBe('error');
  });

  it('should not call use cases and report unavailability when module is missing', async () => {
    const { result } = renderHook(() =>
      useContacts(
        mockRequestPermissionUseCase,
        mockGetContactsUseCase,
        false,
        mockOpenDeviceSettingsUseCase,
      ),
    );

    await act(async () => {
      await result.current.fetchContacts();
    });

    expect(mockRequestPermissionUseCase.execute).not.toHaveBeenCalled();
    expect(mockGetContactsUseCase.execute).not.toHaveBeenCalled();
    expect(result.current.error).toBe(CONTACTS_MESSAGES.unavailable);
    expect(result.current.status).toBe('error');
  });

  it('should reset state', () => {
    const { result } = renderHook(() =>
      useContacts(
        mockRequestPermissionUseCase,
        mockGetContactsUseCase,
        true,
        mockOpenDeviceSettingsUseCase,
      ),
    );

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

    const { result } = renderHook(() =>
      useContacts(
        mockRequestPermissionUseCase,
        mockGetContactsUseCase,
        true,
        mockOpenDeviceSettingsUseCase,
      ),
    );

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

    const { result } = renderHook(() =>
      useContacts(
        mockRequestPermissionUseCase,
        mockGetContactsUseCase,
        true,
        mockOpenDeviceSettingsUseCase,
      ),
    );

    let opened: Result<void> | undefined;
    await act(async () => {
      opened = await result.current.openSettings();
    });

    expect(mockOpenDeviceSettingsUseCase.execute).toHaveBeenCalledTimes(1);
    expect(opened?.isOk()).toBe(true);
  });

  it('should return the failure when device settings cannot be opened', async () => {
    const error = new DeviceSettingsUnavailableError();
    mockOpenDeviceSettingsUseCase.execute.mockResolvedValue(Result.fail(error));

    const { result } = renderHook(() =>
      useContacts(
        mockRequestPermissionUseCase,
        mockGetContactsUseCase,
        true,
        mockOpenDeviceSettingsUseCase,
      ),
    );

    let opened: Result<void> | undefined;
    await act(async () => {
      opened = await result.current.openSettings();
    });

    expect(opened?.isFail()).toBe(true);
    expect(opened?.error).toBe(error);
  });

  it('should return error when module is unavailable', async () => {
    const { result } = renderHook(() =>
      useContacts(
        mockRequestPermissionUseCase,
        mockGetContactsUseCase,
        false,
        mockOpenDeviceSettingsUseCase,
      ),
    );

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
