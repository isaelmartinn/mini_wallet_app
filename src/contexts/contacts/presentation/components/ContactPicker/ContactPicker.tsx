import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Modal,
  FlatList,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
} from 'react-native';
import { di } from '@core/di';
import { useContacts } from '@contexts/contacts/presentation/hooks/useContacts';
import { Contact } from '@contexts/contacts/domain';
import { CONTACTS_MESSAGES } from '@contexts/contacts/presentation/messages';
import { PermissionDeniedState } from './components/PermissionDeniedState';
import { ContactItem } from './components/ContactItem';
import { LoadingState } from './components/LoadingState';
import { NoResultsState } from './components/NoResultsState';
import { NoContactsState } from './components/NoContactsState';
import { styles } from './ContactPicker.styles';

interface ContactPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelectContact: (contact: Contact) => void;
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
    fetchContacts,
    openSettings,
    reset,
  } = useContacts(
    di.contacts.requestPermissionUseCase,
    di.contacts.getContactsUseCase,
    di.contacts.isAvailable,
    di.contacts.openDeviceSettingsUseCase,
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [settingsErrorMessage, setSettingsErrorMessage] = useState<
    string | null
  >(null);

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
      setSettingsErrorMessage(null);
    }
  }, [visible]);

  const handleClose = (): void => {
    setSearchQuery('');
    reset();
    onClose();
  };

  const handleSelectContact = (contact: Contact): void => {
    onSelectContact(contact);
    handleClose();
  };

  const handleOpenSettings = async (): Promise<void> => {
    const result = await openSettings();
    setSettingsErrorMessage(
      result.isFail() ? CONTACTS_MESSAGES.settingsUnavailable : null,
    );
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
          settingsErrorMessage={settingsErrorMessage}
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
