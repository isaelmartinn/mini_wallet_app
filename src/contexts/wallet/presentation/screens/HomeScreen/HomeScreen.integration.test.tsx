import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { type DrawerNavigationProp } from '@react-navigation/drawer';
import { type AppStackParamList } from '@shared/presentation';
import { resetAppState } from '@core/testing/resetAppState/resetAppState';
import { seedAuthSession } from '@core/testing/seedAuthSession/seedAuthSession';
import { advanceTimers } from '@core/testing/advanceTimers/advanceTimers';
import {
  forceTransactionOutcome,
  forceWalletFailure,
} from '@core/testing/forceRandomOutcome/forceRandomOutcome';
import {
  useWalletStore,
  walletApi,
  walletUseCases,
} from '@core/di/providers/WalletProvider/WalletProvider';
import { useLoadWalletData } from '@contexts/wallet/presentation/hooks/useLoadWalletData/useLoadWalletData';
import { HomeScreen } from '@contexts/wallet/presentation/screens/HomeScreen/HomeScreen';

const WALLET_DELAY_MS = 1500;

const navigation = {
  navigate: jest.fn(),
  openDrawer: jest.fn(),
} as unknown as DrawerNavigationProp<AppStackParamList, 'Home'>;

const HomeWithWalletLoad: React.FC = () => {
  useLoadWalletData();
  return <HomeScreen navigation={navigation} />;
};

describe('Home screen', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    await resetAppState();
    await seedAuthSession();
    forceTransactionOutcome('success');
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('shows the loading state while the wallet loads', async () => {
    render(<HomeWithWalletLoad />);

    expect(screen.getByTestId('activity-indicator')).toBeTruthy();

    await advanceTimers(WALLET_DELAY_MS);

    expect(screen.queryByTestId('activity-indicator')).toBeNull();
  });

  it('shows the balance and recent movements when the wallet loads', async () => {
    render(<HomeWithWalletLoad />);

    await advanceTimers(WALLET_DELAY_MS);

    expect(await screen.findByText('$5,835.01')).toBeTruthy();
    expect(screen.getByText('Movimientos recientes')).toBeTruthy();
    expect(screen.getByText('Depósito mensual')).toBeTruthy();
  });

  it('shows the empty state when the wallet has no movements', async () => {
    jest.spyOn(walletApi, 'getWalletData').mockResolvedValue({
      success: true,
      balanceInCents: 0,
      transactions: [],
    });
    render(<HomeWithWalletLoad />);

    await advanceTimers(WALLET_DELAY_MS);

    expect(await screen.findByText('No hay transacciones')).toBeTruthy();
  });

  it('shows the error state and retries the wallet load', async () => {
    forceWalletFailure();
    render(<HomeWithWalletLoad />);

    await advanceTimers(WALLET_DELAY_MS);

    expect(
      await screen.findByText('Error al cargar transacciones'),
    ).toBeTruthy();

    forceTransactionOutcome('success');
    fireEvent.press(screen.getByText('Reintentar'));
    await advanceTimers(WALLET_DELAY_MS);

    expect(await screen.findByText('$5,835.01')).toBeTruthy();
    expect(screen.queryByText('Error al cargar transacciones')).toBeNull();
  });

  it('keeps a transfer made before logging out after logging in again', async () => {
    render(<HomeWithWalletLoad />);
    await advanceTimers(WALLET_DELAY_MS);
    expect(await screen.findByText('$5,835.01')).toBeTruthy();

    await act(async () => {
      await walletUseCases.recordDebitUseCase.execute({
        userId: '1',
        id: 'TXN-ANA',
        amount: 100,
        date: '2026-01-01T00:00:00.000Z',
        description: 'Transferencia a Lucía Ruiz',
        recipient: 'Lucía Ruiz',
      });
    });

    act(() => useWalletStore.getState().reset());
    await act(async () => {
      const loading = useWalletStore.getState().fetchWalletData('1');
      await advanceTimers(WALLET_DELAY_MS);
      await loading;
    });

    expect(await screen.findByText('$5,735.01')).toBeTruthy();
    expect(screen.getByText('Transferencia a Lucía Ruiz')).toBeTruthy();
  });
});
