import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CircleCheck } from 'lucide-react-native';
import { Button } from '@shared/presentation';
import type { Money } from '@shared/domain';
import { formatMoney } from '@shared/presentation';
import { Theme } from '@shared/presentation';
import { FLOW_SAFE_AREA_EDGES } from '@contexts/transactions/presentation/constants';
import { styles } from './TransactionSuccess.styles';

interface TransactionSuccessProps {
  transactionId: string;
  recipientName: string;
  amount: Money;
  onGoHome: () => void;
  onNewTransaction: () => void;
}

export const TransactionSuccess: React.FC<TransactionSuccessProps> = ({
  transactionId,
  recipientName,
  amount,
  onGoHome,
  onNewTransaction,
}) => {
  return (
    <SafeAreaView style={styles.container} edges={FLOW_SAFE_AREA_EDGES}>
      <View style={styles.content}>
        <View style={styles.iconTile}>
          <CircleCheck size={36} color={Theme.colors.success} />
        </View>

        <Text style={styles.title}>¡Transacción exitosa!</Text>
        <Text style={styles.message}>
          Tu dinero ha sido enviado correctamente
        </Text>

        <View style={styles.receiptCard}>
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>ID de transacción</Text>
            <Text style={[styles.receiptValue, styles.transactionIdValue]}>
              {transactionId}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Destinatario</Text>
            <Text style={styles.receiptValue}>{recipientName}</Text>
          </View>
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Monto enviado</Text>
            <Text style={[styles.receiptValue, styles.amountValue]}>
              {formatMoney(amount)}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Button title="Volver al inicio" onPress={onGoHome} />
          <Button
            title="Nueva transacción"
            onPress={onNewTransaction}
            variant="secondary"
          />
        </View>
      </View>
    </SafeAreaView>
  );
};
