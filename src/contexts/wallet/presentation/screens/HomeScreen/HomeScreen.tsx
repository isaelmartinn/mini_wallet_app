import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeNavigationProp } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { StackNavigationProp } from '@react-navigation/stack';
import { Menu } from 'lucide-react-native';
import { useAuthSession } from '@contexts/authentication';
import { useWallet } from '@contexts/wallet/presentation/hooks/useWallet/useWallet';
import { useWalletBalance } from '@contexts/wallet/presentation/hooks/useWalletBalance/useWalletBalance';
import { useWalletLoading } from '@contexts/wallet/presentation/hooks/useWalletLoading/useWalletLoading';
import { BalanceCard } from './components/BalanceCard/BalanceCard';
import { TransactionList } from './components/TransactionList/TransactionList';
import { styles } from './HomeScreen.styles';
import { Theme } from '@shared/presentation';
import { AppStackParamList, RootDrawerParamList } from '@shared/presentation';

const HIT_SLOP = { top: 2, bottom: 2, left: 2, right: 2 };

export type HomeNavigationProp = CompositeNavigationProp<
  StackNavigationProp<AppStackParamList, 'Home'>,
  DrawerNavigationProp<RootDrawerParamList, 'MainStack'>
>;

type HomeScreenProps = {
  navigation: HomeNavigationProp;
};

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { user } = useAuthSession();
  const {
    balance,
    error: balanceError,
    handleRetry: handleBalanceRetry,
  } = useWalletBalance();
  const isBalanceLoading = useWalletLoading();
  const {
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

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mi Billetera</Text>
        <TouchableOpacity
          onPress={() => navigation.openDrawer()}
          style={styles.menuButton}
          activeOpacity={0.7}
          hitSlop={HIT_SLOP}
          testID="menu-button">
          <Menu size={20} color={Theme.colors.onSurface} />
        </TouchableOpacity>
      </View>

      <BalanceCard
        balance={balance}
        userName={user?.name}
        isLoading={isBalanceLoading}
        hasError={!!balanceError}
        onRetry={handleBalanceRetry}
        onSendMoney={handleSendMoney}
      />

      <TransactionList
        transactions={transactions}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        hasError={!!error}
        onRetry={handleRetry}
      />
    </SafeAreaView>
  );
};
