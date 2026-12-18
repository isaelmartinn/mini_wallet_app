import React from 'react';
import { View, Text } from 'react-native';
import { TriangleAlert } from 'lucide-react-native';
import { Button } from '@shared/presentation';
import { Theme } from '@shared/presentation';
import { WALLET_MESSAGES } from '@contexts/wallet/presentation/messages/walletMessages/walletMessages';
import { styles } from './ErrorState.styles';

interface ErrorStateProps {
  onRetry: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ onRetry }) => (
  <View style={styles.container}>
    <View style={styles.iconTile} testID="error-state-icon">
      <TriangleAlert size={32} color={Theme.colors.warning} />
    </View>
    <Text style={styles.title}>{WALLET_MESSAGES.movementsLoadErrorTitle}</Text>
    <Text style={styles.text}>{WALLET_MESSAGES.movementsLoadErrorText}</Text>
    <Button
      title={WALLET_MESSAGES.retry}
      onPress={onRetry}
      variant="secondary"
    />
  </View>
);
