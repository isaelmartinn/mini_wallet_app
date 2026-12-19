import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { TransactionErrorType } from '@contexts/transactions/domain/errors/TransactionFailedError/TransactionFailedError';
import { useTransactionFlowStore } from '@core/di/providers/TransactionsProvider/TransactionsProvider';
import { FLOW_SAFE_AREA_EDGES } from '@contexts/transactions/presentation/constants';
import { usePreventBackWhileProcessing } from '@contexts/transactions/presentation/hooks/usePreventBackWhileProcessing/usePreventBackWhileProcessing';
import { AppStackParamList } from '@shared/presentation';
import { TransactionSuccess } from './components/TransactionSuccess/TransactionSuccess';
import { TransactionError } from './components/TransactionError/TransactionError';
import { styles } from './ResultScreen.styles';

type ResultScreenProps = {
  navigation: StackNavigationProp<AppStackParamList, 'Result'>;
};

export const ResultScreen: React.FC<ResultScreenProps> = ({ navigation }) => {
  const { result, draft, reset, processTransaction, isProcessing } =
    useTransactionFlowStore();
  usePreventBackWhileProcessing({ navigation, isProcessing });

  const handleRetry = async (): Promise<void> => {
    await processTransaction();
  };

  const handleGoHome = (): void => {
    reset();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  };

  const handleNewTransaction = (): void => {
    reset();
    navigation.reset({
      index: 1,
      routes: [{ name: 'Home' }, { name: 'Amount' }],
    });
  };

  if (!result) {
    return (
      <SafeAreaView style={styles.container} edges={FLOW_SAFE_AREA_EDGES}>
        <View style={styles.content}>
          <Text style={styles.title}>Cargando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (result.success) {
    return (
      <TransactionSuccess
        transactionId={result.transactionId || ''}
        recipientName={draft.recipient?.name.value || ''}
        amount={draft.amount}
        onGoHome={handleGoHome}
        onNewTransaction={handleNewTransaction}
      />
    );
  }

  const canRetry =
    result.errorType === TransactionErrorType.NETWORK_ERROR ||
    result.errorType === TransactionErrorType.TIMEOUT;

  return (
    <TransactionError
      errorType={result.errorType || TransactionErrorType.UNKNOWN}
      errorMessage={result.errorMessage || 'Error desconocido'}
      canRetry={canRetry}
      isProcessing={isProcessing}
      onRetry={handleRetry}
      onGoHome={handleGoHome}
    />
  );
};
