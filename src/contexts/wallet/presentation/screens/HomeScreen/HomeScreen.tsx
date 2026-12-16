import React from 'react';
import { View, ActivityIndicator, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { Menu } from 'lucide-react-native';
import { useAuthSession } from '@contexts/authentication';
import { useWallet } from '@contexts/wallet/presentation/hooks/useWallet/useWallet';
import { BalanceCard } from './components/BalanceCard/BalanceCard';
import { TransactionList } from './components/TransactionList/TransactionList';
import { styles } from './HomeScreen.styles';
import { Theme } from '@shared/presentation';
import { AppStackParamList } from '@shared/presentation';

type HomeScreenProps = {
  navigation: DrawerNavigationProp<AppStackParamList, 'Home'>;
};

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { user } = useAuthSession();
  const {
    balance,
    transactions,
    isLoading,
    isRefreshing,
    error,
    handleRefresh,
    handleRetry,
  } = useWallet();

  const handleSendMoney = (): void => {
    navigation.navigate('Amount');
  };

  if (isLoading && transactions.length === 0) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={Theme.colors.primary}
          testID="activity-indicator"
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mi Billetera</Text>
        <TouchableOpacity
          onPress={() => navigation.openDrawer()}
          style={styles.menuButton}
          activeOpacity={0.7}
          testID="menu-button">
          <Menu size={24} color={Theme.colors.text} />
        </TouchableOpacity>
      </View>

      <BalanceCard
        balance={balance}
        userName={user?.name}
        onSendMoney={handleSendMoney}
      />

      <TransactionList
        transactions={transactions}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        hasError={!!error}
        onRetry={handleRetry}
      />
    </SafeAreaView>
  );
};
