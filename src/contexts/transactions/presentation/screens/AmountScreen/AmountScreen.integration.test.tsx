import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { type StackNavigationProp } from '@react-navigation/stack';
import { type AppStackParamList } from '@shared/presentation';
import { resetAppState } from '@core/testing/resetAppState/resetAppState';
import { seedAuthSession } from '@core/testing/seedAuthSession/seedAuthSession';
import { loadWalletData } from '@core/testing/loadWalletData/loadWalletData';
import { forceTransactionOutcome } from '@core/testing/forceRandomOutcome/forceRandomOutcome';
import { AmountScreen } from '@contexts/transactions/presentation/screens/AmountScreen/AmountScreen';

const navigation = {
  navigate: jest.fn(),
  replace: jest.fn(),
} as unknown as StackNavigationProp<AppStackParamList, 'Amount'>;

const AMOUNT_PLACEHOLDER = '0.00';

const enterAmount = (amount: string): void => {
  fireEvent.changeText(screen.getByPlaceholderText(AMOUNT_PLACEHOLDER), amount);
};

describe('Amount screen', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    await resetAppState();
    await seedAuthSession();
    forceTransactionOutcome('success');
    await loadWalletData();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('does not continue with a zero amount', () => {
    render(<AmountScreen navigation={navigation} />);

    enterAmount('0');
    fireEvent.press(screen.getByText('Continuar'));

    expect(navigation.navigate).not.toHaveBeenCalled();
    expect(screen.queryByText('El monto debe ser mayor a 0')).toBeNull();
  });

  it('does not accept a negative sign in the amount', () => {
    render(<AmountScreen navigation={navigation} />);

    enterAmount('-5');

    expect(screen.getByPlaceholderText(AMOUNT_PLACEHOLDER).props.value).toBe(
      '5',
    );
  });

  it('shows the insufficient balance message when the amount is above the balance', () => {
    render(<AmountScreen navigation={navigation} />);

    enterAmount('5835.02');
    fireEvent.press(screen.getByText('Continuar'));

    expect(screen.getByText('Saldo insuficiente')).toBeTruthy();
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it('shows the insufficient balance message while the user types', () => {
    render(<AmountScreen navigation={navigation} />);

    enterAmount('5835.02');

    expect(screen.getByText('Saldo insuficiente')).toBeTruthy();
    expect(
      screen.getByTestId('amount-continue').props.accessibilityState,
    ).toEqual(expect.objectContaining({ disabled: true }));
  });

  it('continues to the recipient step when the amount equals the balance', () => {
    render(<AmountScreen navigation={navigation} />);

    enterAmount('5835.01');
    fireEvent.press(screen.getByText('Continuar'));

    expect(navigation.navigate).toHaveBeenCalledWith('Recipient');
  });
});
