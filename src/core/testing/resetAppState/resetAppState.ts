import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules } from 'react-native';
import { useAuthStore } from '@core/di/providers/AuthProvider/AuthProvider';
import { useWalletStore } from '@core/di/providers/WalletProvider/WalletProvider';
import { useTransactionFlowStore } from '@core/di/providers/TransactionsProvider/TransactionsProvider';

export const resetAppState = async (): Promise<void> => {
  await AsyncStorage.clear();
  useAuthStore.setState({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
  });
  useWalletStore.getState().reset();
  useTransactionFlowStore.getState().reset();
  delete (NativeModules as Record<string, unknown>).ContactsModule;
};
