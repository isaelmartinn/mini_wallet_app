import React from 'react';
import { View, Text } from 'react-native';
import { Button } from '@shared/presentation';
import { WALLET_MESSAGES } from '@contexts/wallet/presentation/messages/walletMessages/walletMessages';
import { styles } from './ErrorState.styles';

interface ErrorStateProps {
  onRetry: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ onRetry }) => (
  <View style={styles.container}>
    <Text style={styles.icon}>⚠️</Text>
    <Text style={styles.title}>{WALLET_MESSAGES.movementsLoadErrorTitle}</Text>
    <Text style={styles.text}>{WALLET_MESSAGES.movementsLoadErrorText}</Text>
    <Button title={WALLET_MESSAGES.retry} onPress={onRetry} variant="outline" />
  </View>
);
