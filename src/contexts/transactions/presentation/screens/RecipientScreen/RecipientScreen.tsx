import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Button, Input } from '@shared/presentation';
import { ContactPicker } from '@contexts/contacts';
import { type ContactDto } from '@contexts/contacts';
import { useTransactionFlowStore } from '@core/di/providers/TransactionsProvider/TransactionsProvider';
import { normalizePhoneNumber } from '@contexts/transactions/presentation/utils/phoneNormalization/phoneNormalization';
import { toRecipientErrorMessages } from '@contexts/transactions/presentation/messages/transactionMessages/transactionMessages';
import { di } from '@core/di/container';
import { AppStackParamList } from '@shared/presentation';
import { styles } from './RecipientScreen.styles';

type RecipientScreenProps = {
  navigation: StackNavigationProp<AppStackParamList, 'Recipient'>;
};

export const RecipientScreen: React.FC<RecipientScreenProps> = ({
  navigation,
}) => {
  const { setRecipient } = useTransactionFlowStore();
  const [name, setName] = useState('');
  const [accountOrPhone, setAccountOrPhone] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    accountOrPhone?: string;
  }>({});
  const [showContactPicker, setShowContactPicker] = useState(false);
  const [isFromContact, setIsFromContact] = useState(false);
  const isContactsAvailable = di.contacts.isAvailable;

  const handleContinue = (): void => {
    const normalizedPhone = normalizePhoneNumber(accountOrPhone.trim());

    const result = setRecipient(name, normalizedPhone);

    if (result.isFail()) {
      setErrors(toRecipientErrorMessages(result.error));
      return;
    }

    navigation.navigate('Summary');
  };

  const handleNameChange = (text: string): void => {
    setName(text);
    if (errors.name) {
      setErrors(prev => ({ ...prev, name: undefined }));
    }
  };

  const handleAccountChange = (text: string): void => {
    let processedValue = text;

    if (isFromContact && text.startsWith('+')) {
      processedValue = text;
    } else {
      processedValue = text.replace(/\D/g, '');
    }

    setAccountOrPhone(processedValue);

    if (!text.startsWith('+')) {
      setIsFromContact(false);
    }

    if (errors.accountOrPhone) {
      setErrors(prev => ({ ...prev, accountOrPhone: undefined }));
    }
  };

  const handleOpenContactPicker = (): void => {
    setShowContactPicker(true);
  };

  const handleCloseContactPicker = (): void => {
    setShowContactPicker(false);
  };

  const handleSelectContact = (contact: ContactDto): void => {
    setName(contact.name);
    setIsFromContact(true);
    setAccountOrPhone(contact.phoneNumber);
    setErrors({});
  };

  const isButtonDisabled = !name.trim() || !accountOrPhone.trim();

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <View style={styles.header}>
              <Text style={styles.title}>¿A quién le envías?</Text>
              <Text style={styles.subtitle}>
                Ingresa los datos del destinatario
              </Text>
            </View>

            <View style={styles.form}>
              {isContactsAvailable && (
                <TouchableOpacity
                  testID="select-contact-button"
                  style={styles.contactButton}
                  onPress={handleOpenContactPicker}
                  activeOpacity={0.7}>
                  <Text style={styles.contactButtonText}>
                    📱 Seleccionar de contactos
                  </Text>
                </TouchableOpacity>
              )}

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nombre completo</Text>
                <Input
                  testID="recipient-name"
                  value={name}
                  onChangeText={handleNameChange}
                  placeholder="Ej: Juan Pérez"
                  error={errors.name}
                  autoCapitalize="words"
                  autoFocus={!isContactsAvailable}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Número de teléfono</Text>
                <Input
                  testID="recipient-phone"
                  value={accountOrPhone}
                  onChangeText={handleAccountChange}
                  placeholder={
                    isFromContact ? 'Ej: +521234567890' : '10 dígitos'
                  }
                  error={errors.accountOrPhone}
                  keyboardType={isFromContact ? 'phone-pad' : 'number-pad'}
                  maxLength={isFromContact ? 13 : 10}
                />
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button
            testID="recipient-continue"
            title="Continuar"
            onPress={handleContinue}
            disabled={isButtonDisabled}
          />
        </View>
      </KeyboardAvoidingView>

      <ContactPicker
        visible={showContactPicker}
        onClose={handleCloseContactPicker}
        onSelectContact={handleSelectContact}
      />
    </SafeAreaView>
  );
};
