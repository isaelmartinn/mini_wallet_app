import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Modal,
  FlatList,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { di } from '@core/di/container';
import { useContacts } from '@contexts/contacts/presentation/hooks/useContacts/useContacts';
import { Contact } from '@contexts/contacts/domain/entities/Contact/Contact';
import type { ContactDto } from '@contexts/contacts/application/dto/ContactDto/ContactDto';
import { PermissionDeniedState } from './components/PermissionDeniedState/PermissionDeniedState';
import { ContactItem } from './components/ContactItem/ContactItem';
import { LoadingState } from './components/LoadingState/LoadingState';
import { NoResultsState } from './components/NoResultsState/NoResultsState';
import { NoContactsState } from './components/NoContactsState/NoContactsState';
import { styles } from './ContactPicker.styles';

interface ContactPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelectContact: (contact: ContactDto) => void;
}

export const ContactPicker: React.FC<ContactPickerProps> = ({
  visible,
  onClose,
  onSelectContact,
}) => {
  const {
    contacts,
    isLoading,
    permissionDenied,
    isAvailable,
    canAskAgain,
    settingsError,
    clearSettingsError,
    fetchContacts,
    openSettings,
    reset,
  } = useContacts({
    requestPermissionUseCase: di.contacts.requestPermissionUseCase,
    getContactsUseCase: di.contacts.getContactsUseCase,
    openDeviceSettingsUseCase: di.contacts.openDeviceSettingsUseCase,
    isAvailable: di.contacts.isAvailable,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);

  useEffect(() => {
    if (visible && isAvailable) {
      const loadContacts = async (): Promise<void> => {
        await fetchContacts();
      };
      loadContacts();
    }
  }, [visible, isAvailable, fetchContacts]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredContacts(contacts);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = contacts.filter(
        contact =>
          contact.name.toLowerCase().includes(query) ||
          contact.phoneNumber.includes(query),
      );
      setFilteredContacts(filtered);
    }
  }, [searchQuery, contacts]);

  useEffect(() => {
    if (visible) {
      clearSettingsError();
    }
  }, [visible, clearSettingsError]);

  const handleClose = (): void => {
    setSearchQuery('');
    reset();
    onClose();
  };

  const handleSelectContact = (contact: Contact): void => {
    onSelectContact(contact.toDTO());
    handleClose();
  };

  const handleOpenSettings = async (): Promise<void> => {
    await openSettings();
  };

  const handleManualEntry = (): void => {
    handleClose();
  };

  const renderEmptyState = (): React.ReactElement => {
    if (isLoading) {
      return <LoadingState />;
    }

    if (permissionDenied) {
      return (
        <PermissionDeniedState
          canAskAgain={canAskAgain}
          onOpenSettings={handleOpenSettings}
          onManualEntry={handleManualEntry}
          settingsErrorMessage={settingsError}
        />
      );
    }

    if (searchQuery && filteredContacts.length === 0) {
      return <NoResultsState />;
    }

    if (contacts.length === 0) {
      return <NoContactsState />;
    }

    return <></>;
  };

  if (!isAvailable) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={handleClose}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Seleccionar contacto</Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>Cerrar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por nombre o teléfono"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <FlatList
          data={filteredContacts}
          renderItem={({ item }) => (
            <ContactItem contact={item} onPress={handleSelectContact} />
          )}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmptyState}
          showsVerticalScrollIndicator={true}
        />
      </SafeAreaView>
    </Modal>
  );
};
