import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { HomeScreen } from './HomeScreen';
import { useAuthSession } from '@contexts/authentication';
import { useWallet } from '@contexts/wallet/presentation/hooks/useWallet/useWallet';
import { useWalletBalance } from '@contexts/wallet/presentation/hooks/useWalletBalance/useWalletBalance';
import { useWalletLoading } from '@contexts/wallet/presentation/hooks/useWalletLoading/useWalletLoading';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { AppStackParamList } from '@shared/presentation';

jest.mock(
  '@contexts/authentication/presentation/hooks/useAuthSession/useAuthSession',
);
jest.mock('@contexts/wallet/presentation/hooks/useWallet/useWallet');
jest.mock(
  '@contexts/wallet/presentation/hooks/useWalletBalance/useWalletBalance',
);
jest.mock(
  '@contexts/wallet/presentation/hooks/useWalletLoading/useWalletLoading',
);
jest.mock('./components/BalanceCard/BalanceCard', () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { View, Text, TouchableOpacity } = require('react-native');
  return {
    BalanceCard: jest.fn(({ onSendMoney, hasError, onRetry, isLoading }) => {
      return (
        <View testID="balance-card">
          <Text>Balance Card</Text>
          {isLoading && <Text>Cargando saldo</Text>}
          {hasError && (
            <TouchableOpacity testID="balance-retry" onPress={onRetry}>
              <Text>Reintentar saldo</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity testID="send-money-button" onPress={onSendMoney}>
            <Text>Enviar</Text>
          </TouchableOpacity>
        </View>
      );
    }),
  };
});
jest.mock('./components/TransactionList/TransactionList', () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { View, Text, TouchableOpacity } = require('react-native');
  return {
    TransactionList: jest.fn(({ onRefresh, onRetry, hasError, isLoading }) => {
      return (
        <View testID="transaction-list">
          <Text>Transaction List</Text>
          {isLoading && <Text>Cargando movimientos</Text>}
          {hasError && (
            <TouchableOpacity testID="retry-button" onPress={onRetry}>
              <Text>Reintentar</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity testID="refresh-button" onPress={onRefresh}>
            <Text>Refrescar</Text>
          </TouchableOpacity>
        </View>
      );
    }),
  };
});

type MockNavigation = Partial<DrawerNavigationProp<AppStackParamList, 'Home'>>;

describe('HomeScreen', () => {
  const mockNavigate = jest.fn();
  const mockOpenDrawer = jest.fn();
  const mockHandleRefresh = jest.fn();
  const mockHandleRetry = jest.fn();
  const mockHandleBalanceRetry = jest.fn();

  const mockNavigation: MockNavigation = {
    navigate: mockNavigate,
    openDrawer: mockOpenDrawer,
  };

  const mockUser = {
    id: '1',
    name: 'Juan Pérez',
    email: 'juan@example.com',
  };

  const mockTransactions = [
    {
      id: '1',
      amount: 500,
      date: new Date().toISOString(),
      description: 'Pago recibido',
      type: 'in' as const,
      status: 'completed' as const,
    },
    {
      id: '2',
      amount: 250,
      date: new Date().toISOString(),
      description: 'Pago enviado',
      type: 'out' as const,
      status: 'completed' as const,
    },
  ];

  const givenWallet = (overrides: Record<string, unknown> = {}) => {
    (useWallet as jest.Mock).mockReturnValue({
      transactions: mockTransactions,
      isLoading: false,
      isRefreshing: false,
      error: null,
      handleRefresh: mockHandleRefresh,
      handleRetry: mockHandleRetry,
      ...overrides,
    });
  };

  const givenBalance = (overrides: Record<string, unknown> = {}) => {
    (useWalletBalance as jest.Mock).mockReturnValue({
      balance: 1000,
      error: null,
      handleRetry: mockHandleBalanceRetry,
      ...overrides,
    });
  };

  const renderScreen = () =>
    render(
      <HomeScreen
        navigation={
          mockNavigation as DrawerNavigationProp<AppStackParamList, 'Home'>
        }
      />,
    );

  beforeEach(() => {
    jest.clearAllMocks();

    (useAuthSession as jest.Mock).mockReturnValue({
      user: mockUser,
      isAuthenticated: true,
    });
    (useWalletLoading as jest.Mock).mockReturnValue(false);
    givenBalance();
    givenWallet();
  });

  it('should keep the header and balance card visible while movements are loading', () => {
    givenWallet({ transactions: [], isLoading: true });

    const { getByText, getByTestId } = renderScreen();

    expect(getByText('Mi Billetera')).toBeTruthy();
    expect(getByTestId('balance-card')).toBeTruthy();
    expect(getByText('Cargando movimientos')).toBeTruthy();
  });

  it('should render header with title and menu button', () => {
    const { getByText, getByTestId } = renderScreen();

    expect(getByText('Mi Billetera')).toBeTruthy();
    expect(getByTestId('menu-button')).toBeTruthy();
  });

  it('should open drawer when menu button is pressed', () => {
    const { getByTestId } = renderScreen();

    fireEvent.press(getByTestId('menu-button'));

    expect(mockOpenDrawer).toHaveBeenCalledTimes(1);
  });

  it('should render BalanceCard', () => {
    const { getByTestId } = renderScreen();

    expect(getByTestId('balance-card')).toBeTruthy();
  });

  it('should navigate to Amount screen when send money is triggered', () => {
    const { getByTestId } = renderScreen();

    fireEvent.press(getByTestId('send-money-button'));

    expect(mockNavigate).toHaveBeenCalledWith('Amount');
  });

  it('should pass the balance loading state to BalanceCard', () => {
    (useWalletLoading as jest.Mock).mockReturnValue(true);

    const { getByText } = renderScreen();

    expect(getByText('Cargando saldo')).toBeTruthy();
  });

  it('should pass the balance error to BalanceCard and retry only the balance', () => {
    givenBalance({ error: 'Error al cargar los datos' });

    const { getByTestId } = renderScreen();
    fireEvent.press(getByTestId('balance-retry'));

    expect(mockHandleBalanceRetry).toHaveBeenCalledTimes(1);
    expect(mockHandleRetry).not.toHaveBeenCalled();
  });

  it('should render TransactionList with correct props', () => {
    const { getByTestId } = renderScreen();

    expect(getByTestId('transaction-list')).toBeTruthy();
  });

  it('should call handleRefresh when refresh is triggered', () => {
    const { getByTestId } = renderScreen();

    fireEvent.press(getByTestId('refresh-button'));

    expect(mockHandleRefresh).toHaveBeenCalledTimes(1);
  });

  it('should call handleRetry when movements retry is triggered', () => {
    givenWallet({ error: 'Error al cargar datos' });

    const { getByTestId } = renderScreen();
    fireEvent.press(getByTestId('retry-button'));

    expect(mockHandleRetry).toHaveBeenCalledTimes(1);
    expect(mockHandleBalanceRetry).not.toHaveBeenCalled();
  });

  it('should pass movements error state to TransactionList', () => {
    givenWallet({ error: 'Error al cargar datos' });

    const { getByTestId } = renderScreen();

    expect(getByTestId('retry-button')).toBeTruthy();
  });

  it('should render correctly when user is null', () => {
    (useAuthSession as jest.Mock).mockReturnValue({
      user: null,
      isAuthenticated: false,
    });

    const { getByText, getByTestId } = renderScreen();

    expect(getByText('Mi Billetera')).toBeTruthy();
    expect(getByTestId('balance-card')).toBeTruthy();
  });

  it('should render correctly with empty transactions', () => {
    givenWallet({ transactions: [] });

    const { getByText, getByTestId } = renderScreen();

    expect(getByText('Mi Billetera')).toBeTruthy();
    expect(getByTestId('transaction-list')).toBeTruthy();
  });

  it('should render correctly with isRefreshing state', () => {
    givenWallet({ isRefreshing: true });

    const { getByText, getByTestId } = renderScreen();

    expect(getByText('Mi Billetera')).toBeTruthy();
    expect(getByTestId('transaction-list')).toBeTruthy();
  });
});
