import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Platform,
  Pressable,
  Keyboard,
  type TextInputInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  KeyboardAvoidingView,
  KeyboardStickyView,
} from 'react-native-keyboard-controller';
import { StackNavigationProp } from '@react-navigation/stack';
import { Button } from '@shared/presentation';
import { formatCurrency } from '@shared/presentation';
import { Skeleton } from '@shared/presentation';
import { AppStackParamList } from '@shared/presentation';
import {
  useWalletBalance,
  useWalletLoading,
  WALLET_MESSAGES,
} from '@contexts/wallet';
import { useTransactionFlowStore } from '@core/di/providers/TransactionsProvider/TransactionsProvider';
import { useInactivityTimeout } from '@contexts/transactions/presentation/hooks/useInactivityTimeout/useInactivityTimeout';
import { TRANSACTION_TIMEOUT_MS } from '@contexts/transactions/presentation/constants';
import { toAmountErrorMessage } from '@contexts/transactions/presentation/messages/transactionMessages/transactionMessages';
import { Theme } from '@shared/presentation';
import { styles } from './AmountScreen.styles';

type AmountScreenProps = {
  navigation: StackNavigationProp<AppStackParamList, 'Amount'>;
};

const formatInputAmount = (value: string): string => {
  if (!value) {
    return '';
  }

  const parts = value.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return parts.join('.');
};

const KEYBOARD_BEHAVIOR =
  Platform.OS === 'ios' ? 'padding' : 'translate-with-padding';
const FooterContainer = Platform.OS === 'ios' ? View : KeyboardStickyView;

export const AmountScreen: React.FC<AmountScreenProps> = ({ navigation }) => {
  const {
    balance,
    error: balanceError,
    handleRetry: handleBalanceRetry,
  } = useWalletBalance();
  const isWalletLoading = useWalletLoading();
  const { setAmount } = useTransactionFlowStore();
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState<string | undefined>();
  const amountInputRef = useRef<TextInputInstance>(null);

  const { resetTimer } = useInactivityTimeout({
    timeoutMs: TRANSACTION_TIMEOUT_MS,
    onTimeout: () => {
      navigation.replace('Timeout');
    },
    enabled: true,
  });

  const validateTypedAmount = (value: string): string | undefined => {
    const amount = parseFloat(value);

    if (isWalletLoading || balanceError || isNaN(amount) || amount <= 0) {
      return undefined;
    }

    const result = setAmount(amount);

    return result.isFail() ? toAmountErrorMessage(result.error) : undefined;
  };

  const handleAmountChange = (text: string): void => {
    resetTimer();

    let numericValue = text.replace(/[^0-9.]/g, '');

    const parts = numericValue.split('.');
    if (parts.length > 2) {
      numericValue = parts[0] + '.' + parts.slice(1).join('');
    }

    if (parts[1] && parts[1].length > 2) {
      numericValue = parts[0] + '.' + parts[1].substring(0, 2);
    }

    if (
      numericValue.startsWith('0') &&
      numericValue.length > 1 &&
      numericValue[1] !== '.'
    ) {
      const withoutLeadingZeros = numericValue.replace(/^0+/, '');
      numericValue = withoutLeadingZeros || '0';
    }

    setInputValue(numericValue);
    setError(validateTypedAmount(numericValue));
  };

  const handleContinue = (): void => {
    resetTimer();

    const amount = parseFloat(inputValue);

    if (isNaN(amount)) {
      setError('Ingresa un monto válido');
      return;
    }

    const result = setAmount(amount);

    if (result.isFail()) {
      setError(toAmountErrorMessage(result.error));
      return;
    }

    navigation.navigate('Recipient');
  };

  const isButtonDisabled =
    isWalletLoading ||
    !!balanceError ||
    !inputValue ||
    parseFloat(inputValue) <= 0 ||
    !!error;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={KEYBOARD_BEHAVIOR}
        automaticOffset={Platform.OS === 'ios'}
        style={styles.keyboardView}>
        <Pressable
          style={styles.content}
          onPress={Keyboard.dismiss}
          accessible={false}>
          <View style={styles.header}>
            <Text style={styles.title}>¿Cuánto quieres enviar?</Text>
            <Text style={styles.balanceLabel}>Saldo disponible</Text>
            {balanceError ? (
              <View style={styles.balanceErrorContainer}>
                <Text style={styles.errorText}>
                  {WALLET_MESSAGES.balanceLoadError}
                </Text>
                <Button
                  testID="balance-retry"
                  title={WALLET_MESSAGES.retry}
                  onPress={handleBalanceRetry}
                  variant="outline"
                  size="small"
                />
              </View>
            ) : isWalletLoading ? (
              <Skeleton
                style={styles.balanceSkeleton}
                testID="amount-balance-skeleton"
              />
            ) : (
              <Text style={styles.balanceAmount}>
                {formatCurrency(balance)}
              </Text>
            )}
          </View>

          <Pressable
            style={styles.inputContainer}
            onPress={() => amountInputRef.current?.focus()}
            accessible={false}>
            <Text style={styles.currencySymbol}>$</Text>
            <TextInput
              ref={amountInputRef}
              testID="amount-input"
              value={formatInputAmount(inputValue)}
              onChangeText={handleAmountChange}
              placeholder="0.00"
              keyboardType="decimal-pad"
              autoFocus
              style={styles.amountInput}
              placeholderTextColor={Theme.colors.outline}
            />
          </Pressable>

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
        </Pressable>
        <FooterContainer>
          <View style={styles.footer}>
            <Button
              testID="amount-continue"
              title="Continuar"
              onPress={handleContinue}
              disabled={isButtonDisabled}
            />
          </View>
        </FooterContainer>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
