import React from 'react';
import { View, Text, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CircleAlert,
  CircleX,
  Clock,
  WifiOff,
  type LucideIcon,
} from 'lucide-react-native';
import { Button } from '@shared/presentation';
import { TransactionErrorType } from '@contexts/transactions/domain/errors/TransactionFailedError/TransactionFailedError';
import { Theme } from '@shared/presentation';
import { FLOW_SAFE_AREA_EDGES } from '@contexts/transactions/presentation/constants';
import { styles } from './TransactionError.styles';

interface TransactionErrorProps {
  errorType: TransactionErrorType;
  errorMessage: string;
  canRetry: boolean;
  isProcessing: boolean;
  onRetry: () => void;
  onGoHome: () => void;
}

interface ErrorVisual {
  Icon: LucideIcon;
  color: string;
  tileStyle: ViewStyle;
}

const ERROR_VISUALS: Record<TransactionErrorType, ErrorVisual> = {
  [TransactionErrorType.INSUFFICIENT_FUNDS]: {
    Icon: CircleAlert,
    color: Theme.colors.error,
    tileStyle: styles.errorTile,
  },
  [TransactionErrorType.NETWORK_ERROR]: {
    Icon: WifiOff,
    color: Theme.colors.error,
    tileStyle: styles.errorTile,
  },
  [TransactionErrorType.TIMEOUT]: {
    Icon: Clock,
    color: Theme.colors.warning,
    tileStyle: styles.warningTile,
  },
  [TransactionErrorType.UNKNOWN]: {
    Icon: CircleX,
    color: Theme.colors.error,
    tileStyle: styles.errorTile,
  },
};

export const TransactionError: React.FC<TransactionErrorProps> = ({
  errorType,
  errorMessage,
  canRetry,
  isProcessing,
  onRetry,
  onGoHome,
}) => {
  const { Icon, color, tileStyle } = ERROR_VISUALS[errorType];

  return (
    <SafeAreaView style={styles.container} edges={FLOW_SAFE_AREA_EDGES}>
      <View style={styles.content}>
        <View style={[styles.iconTile, tileStyle]}>
          <Icon size={36} color={color} />
        </View>

        <Text style={styles.title}>Transacción fallida</Text>
        <Text style={styles.message}>{errorMessage}</Text>

        <View style={styles.actions}>
          {canRetry && (
            <Button
              testID="transaction-retry"
              title="Reintentar"
              onPress={onRetry}
              loading={isProcessing}
            />
          )}
          <Button
            testID="transaction-go-home"
            title="Volver al inicio"
            onPress={onGoHome}
            variant={canRetry ? 'secondary' : 'primary'}
            disabled={isProcessing}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};
