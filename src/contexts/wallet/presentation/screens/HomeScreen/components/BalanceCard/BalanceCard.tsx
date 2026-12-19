import React from 'react';
import { View, Text } from 'react-native';
import { Send } from 'lucide-react-native';
import { styles } from './BalanceCard.styles';
import type { Money } from '@shared/domain';
import { formatMoney } from '@shared/presentation';
import { Button } from '@shared/presentation';
import { Skeleton } from '@shared/presentation';
import { Theme } from '@shared/presentation';
import { WALLET_MESSAGES } from '@contexts/wallet/presentation/messages/walletMessages/walletMessages';

interface BalanceCardProps {
  balance: Money;
  userName?: string;
  isLoading?: boolean;
  hasError?: boolean;
  onRetry?: () => void;
  onSendMoney?: () => void;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({
  balance,
  userName,
  isLoading = false,
  hasError = false,
  onRetry,
  onSendMoney,
}) => {
  const renderBalance = (): React.ReactNode => {
    if (hasError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {WALLET_MESSAGES.balanceLoadError}
          </Text>
          {onRetry && (
            <Button
              testID="balance-retry-button"
              title={WALLET_MESSAGES.retry}
              onPress={onRetry}
              variant="secondary"
              size="small"
            />
          )}
        </View>
      );
    }

    if (isLoading) {
      return (
        <Skeleton style={styles.balanceSkeleton} testID="balance-skeleton" />
      );
    }

    return <Text style={styles.balance}>{formatMoney(balance)}</Text>;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hola, {userName || 'Usuario'}</Text>
        <Text style={styles.label}>Saldo disponible</Text>
      </View>
      {renderBalance()}

      {onSendMoney && (
        <View>
          <Button
            testID="send-money-button"
            title="Enviar dinero"
            onPress={onSendMoney}
            variant="secondary"
            leftIcon={<Send size={20} color={Theme.colors.primary} />}
            fullWidth
          />
        </View>
      )}
    </View>
  );
};
