import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { Clock } from 'lucide-react-native';
import { useTransactionFlowStore } from '@core/di/providers/TransactionsProvider/TransactionsProvider';
import { AppStackParamList, Button } from '@shared/presentation';
import { Theme } from '@shared/presentation';
import { styles } from './TimeoutScreen.styles';

interface TimeoutScreenProps {
  navigation: StackNavigationProp<AppStackParamList, 'Timeout'>;
}

export const TimeoutScreen: React.FC<TimeoutScreenProps> = ({ navigation }) => {
  const { reset } = useTransactionFlowStore();

  const handleTryAgain = (): void => {
    reset();
    navigation.reset({
      index: 1,
      routes: [{ name: 'Home' }, { name: 'Amount' }],
    });
  };

  const handleGoHome = (): void => {
    reset();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconTile}>
          <Clock size={36} color={Theme.colors.warning} />
        </View>

        <Text style={styles.title}>Transacción fallida</Text>

        <Text style={styles.description}>
          La transacción tardó demasiado. Intenta de nuevo
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <Button title="Reintentar" onPress={handleTryAgain} />
        <Button
          title="Volver al inicio"
          onPress={handleGoHome}
          variant="secondary"
        />
      </View>
    </SafeAreaView>
  );
};
