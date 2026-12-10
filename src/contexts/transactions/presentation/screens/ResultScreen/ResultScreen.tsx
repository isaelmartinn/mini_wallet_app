import React from 'react';
import { View, Text, SafeAreaView } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { TransactionErrorType } from '@contexts/transactions/domain';
import { useTransactionFlowStore } from '@contexts/transactions/presentation/store';
import { AppStackParamList } from '@shared/presentation/navigation';
import { TransactionSuccess } from './components/TransactionSuccess';
import { TransactionError } from './components/TransactionError';
import { styles } from './ResultScreen.styles';

type ResultScreenProps = {
  navigation: StackNavigationProp<AppStackParamList, 'Result'>;
};

export const ResultScreen: React.FC<ResultScreenProps> = ({ navigation }) => {
  const { result, draft, reset, processTransaction, isProcessing } =
    useTransactionFlowStore();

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
      <SafeAreaView style={styles.container}>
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
        amount={draft.amount.toPesos()}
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
