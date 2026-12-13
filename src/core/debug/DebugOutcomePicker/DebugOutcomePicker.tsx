import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import type { ForcedTransactionOutcome } from '@contexts/transactions/infrastructure/api/transactionsApi/transactionsApi';
import { forcedOutcomeControl } from '@core/di/providers/TransactionsProvider/TransactionsProvider';
import { styles } from './DebugOutcomePicker.styles';

interface DebugOutcomeOption {
  value: ForcedTransactionOutcome;
  label: string;
}

const OPTIONS: DebugOutcomeOption[] = [
  { value: 'SUCCESS', label: 'Éxito' },
  { value: 'INSUFFICIENT_FUNDS', label: 'Fondos' },
  { value: 'NETWORK_ERROR', label: 'Red' },
  { value: 'TIMEOUT', label: 'Timeout' },
  { value: 'UNKNOWN', label: 'Desconocido' },
];

export const DebugOutcomePicker: React.FC = () => {
  const [selected, setSelected] = useState<ForcedTransactionOutcome | null>(
    forcedOutcomeControl.get(),
  );

  const handleSelect = (outcome: ForcedTransactionOutcome): void => {
    forcedOutcomeControl.set(outcome);
    setSelected(outcome);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Debug: resultado de transacción</Text>
      <View style={styles.options}>
        {OPTIONS.map(option => (
          <TouchableOpacity
            key={option.value}
            testID={`debug-outcome-${option.value}`}
            style={[
              styles.option,
              selected === option.value && styles.optionSelected,
            ]}
            onPress={() => handleSelect(option.value)}
            activeOpacity={0.7}>
            <Text
              style={[
                styles.optionText,
                selected === option.value && styles.optionTextSelected,
              ]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.status}>
        {`Resultado forzado: ${selected ?? 'aleatorio'}`}
      </Text>
    </View>
  );
};
