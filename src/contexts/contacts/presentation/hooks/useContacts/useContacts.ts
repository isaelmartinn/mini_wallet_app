import { useState, useCallback } from 'react';
import { Contact } from '@contexts/contacts/domain/entities/Contact/Contact';
import type { Result } from '@shared/domain';
import { GetContactsUseCase } from '@contexts/contacts/application/use-cases/GetContactsUseCase/GetContactsUseCase';
import { OpenDeviceSettingsUseCase } from '@contexts/contacts/application/use-cases/OpenDeviceSettingsUseCase/OpenDeviceSettingsUseCase';
import { RequestContactsPermissionUseCase } from '@contexts/contacts/application/use-cases/RequestContactsPermissionUseCase/RequestContactsPermissionUseCase';
import { CONTACTS_MESSAGES } from '@contexts/contacts/presentation/messages/contactsMessages/contactsMessages';

export type ContactsViewStatus = 'loading' | 'error' | 'success' | 'empty';

export interface UseContactsOptions {
  requestPermissionUseCase: RequestContactsPermissionUseCase;
  getContactsUseCase: GetContactsUseCase;
  openDeviceSettingsUseCase: OpenDeviceSettingsUseCase;
  isAvailable: boolean;
}

export interface UseContactsReturn {
  contacts: Contact[];
  isLoading: boolean;
  error: string | null;
  settingsError: string | null;
  permissionDenied: boolean;
  permissionGranted: boolean;
  canAskAgain: boolean;
  isAvailable: boolean;
  status: ContactsViewStatus;
  requestPermission: () => Promise<boolean>;
  fetchContacts: () => Promise<void>;
  openSettings: () => Promise<Result<void>>;
  clearSettingsError: () => void;
  reset: () => void;
}

/**
 * useContacts Hook
 * Manages contacts state and interactions with use cases.
 * Requires injected use cases for testability.
 */
export const useContacts = ({
  requestPermissionUseCase,
  getContactsUseCase,
  openDeviceSettingsUseCase,
  isAvailable,
}: UseContactsOptions): UseContactsReturn => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [canAskAgain, setCanAskAgain] = useState(true);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!isAvailable) {
      setError(CONTACTS_MESSAGES.unavailable);
      return false;
    }

    try {
      setIsLoading(true);
      setError(null);

      const result = await requestPermissionUseCase.execute();
      const status = result.value;

      if (result.isFail() || !status) {
        setError(
          result.error?.message ?? CONTACTS_MESSAGES.permissionRequestFailed,
        );
        return false;
      }

      setPermissionGranted(status.granted);
      setPermissionDenied(!status.granted);
      setCanAskAgain(status.canAskAgain);

      if (!status.granted) {
        setError(CONTACTS_MESSAGES.permissionDenied);
      }

      return status.granted;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : CONTACTS_MESSAGES.permissionRequestFailed,
      );
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [isAvailable, requestPermissionUseCase]);

  const fetchContacts = useCallback(async (): Promise<void> => {
    if (!isAvailable) {
      setError(CONTACTS_MESSAGES.unavailable);
      return;
    }

    if (!permissionGranted) {
      const granted = await requestPermission();
      if (!granted) {
        return;
      }
    }

    try {
      setIsLoading(true);
      setError(null);

      const result = await getContactsUseCase.execute();

      if (result.isOk()) {
        setContacts(result.value ?? []);
      } else {
        setError(result.error?.message ?? CONTACTS_MESSAGES.readFailed);
        setContacts([]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : CONTACTS_MESSAGES.readFailed,
      );
      setContacts([]);
    } finally {
      setIsLoading(false);
    }
  }, [isAvailable, permissionGranted, requestPermission, getContactsUseCase]);

  const openSettings = useCallback(async (): Promise<Result<void>> => {
    const result = await openDeviceSettingsUseCase.execute();
    setSettingsError(
      result.isFail() ? CONTACTS_MESSAGES.settingsUnavailable : null,
    );
    return result;
  }, [openDeviceSettingsUseCase]);

  const reset = useCallback((): void => {
    setContacts([]);
    setError(null);
    setSettingsError(null);
    setIsLoading(false);
    setPermissionDenied(false);
    setCanAskAgain(true);
  }, []);

  const clearSettingsError = useCallback((): void => {
    setSettingsError(null);
  }, []);

  const status: ContactsViewStatus = isLoading
    ? 'loading'
    : error
    ? 'error'
    : contacts.length > 0
    ? 'success'
    : 'empty';

  return {
    contacts,
    isLoading,
    error,
    settingsError,
    permissionDenied,
    permissionGranted,
    canAskAgain,
    isAvailable,
    status,
    requestPermission,
    fetchContacts,
    openSettings,
    clearSettingsError,
    reset,
  };
};
