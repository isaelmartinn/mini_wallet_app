import React from 'react';
import { Keyboard, TextInput } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AmountScreen } from './AmountScreen';
import { useWalletBalance, useWalletLoading } from '@contexts/wallet';
import { useTransactionFlowStore } from '@core/di/providers/TransactionsProvider/TransactionsProvider';
import { useInactivityTimeout } from '@contexts/transactions/presentation/hooks/useInactivityTimeout/useInactivityTimeout';
import { InsufficientBalanceError } from '@contexts/transactions/domain/errors/InsufficientBalanceError/InsufficientBalanceError';
import { Result } from '@shared/domain';
import { MXN, Money } from '@shared/domain';
import { AppStackParamList } from '@shared/presentation';

jest.mock('@contexts/wallet', () => ({
  useWalletBalance: jest.fn(),
  useWalletLoading: jest.fn(),
  WALLET_MESSAGES: jest.requireActual(
    '@contexts/wallet/presentation/messages/walletMessages/walletMessages',
  ).WALLET_MESSAGES,
}));
jest.mock(
  '@core/di/providers/TransactionsProvider/TransactionsProvider',
  () => ({
    useTransactionFlowStore: jest.fn(),
  }),
);
jest.mock(
  '@contexts/transactions/presentation/hooks/useInactivityTimeout/useInactivityTimeout',
);

const mockNavigation = {
  navigate: jest.fn(),
  replace: jest.fn(),
} as unknown as StackNavigationProp<AppStackParamList, 'Amount'>;

describe('AmountScreen', () => {
  const mockSetAmount = jest.fn();
  const mockResetTimer = jest.fn();
  const mockHandleBalanceRetry = jest.fn();
  let mockOnTimeout: () => void;

  beforeEach(() => {
    jest.clearAllMocks();
    (useWalletBalance as jest.Mock).mockReturnValue({
      balance: Money.fromDecimalString('10000', MXN).getOrThrow(),
      error: null,
      handleRetry: mockHandleBalanceRetry,
    });
    (useWalletLoading as jest.Mock).mockReturnValue(false);
    (useTransactionFlowStore as unknown as jest.Mock).mockReturnValue({
      setAmount: mockSetAmount,
    });
    mockSetAmount.mockImplementation((amountText: string) =>
      Number(amountText) > 10000
        ? Result.fail(new InsufficientBalanceError())
        : Result.ok(Money.fromDecimalString(amountText, MXN).getOrThrow()),
    );
    (useInactivityTimeout as jest.Mock).mockImplementation(({ onTimeout }) => {
      mockOnTimeout = onTimeout;
      return {
        resetTimer: mockResetTimer,
        remainingTime: 60000,
        isActive: true,
      };
    });
  });

  it('dismisses the keyboard when the user taps outside the amount input', () => {
    const dismissSpy = jest.spyOn(Keyboard, 'dismiss');
    const { getByText } = render(<AmountScreen navigation={mockNavigation} />);

    fireEvent.press(getByText('¿Cuánto quieres enviar?'));

    expect(dismissSpy).toHaveBeenCalledTimes(1);
  });

  it('focuses the amount input when the area around it is pressed', () => {
    const { getByText, UNSAFE_getByType } = render(
      <AmountScreen navigation={mockNavigation} />,
    );
    const focusSpy = jest.spyOn(UNSAFE_getByType(TextInput).instance, 'focus');

    fireEvent.press(getByText('$'));

    expect(focusSpy).toHaveBeenCalledTimes(1);
  });

  it('should render correctly', () => {
    const { getByText, getByPlaceholderText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    expect(getByText('¿Cuánto quieres enviar?')).toBeTruthy();
    expect(getByText('Saldo disponible')).toBeTruthy();
    expect(getByPlaceholderText('0.00')).toBeTruthy();
  });

  it('should format balance with currency format', () => {
    const { getByText } = render(<AmountScreen navigation={mockNavigation} />);

    expect(getByText(/10,000\.00/)).toBeTruthy();
  });

  it('should handle multiple leading zeros by keeping only one', () => {
    const { getByPlaceholderText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    const input = getByPlaceholderText('0.00');

    fireEvent.changeText(input, '000');

    expect(input.props.value).toBe('0');
  });

  it('should remove leading zeros from numbers', () => {
    const { getByPlaceholderText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    const input = getByPlaceholderText('0.00');

    fireEvent.changeText(input, '00123');

    expect(input.props.value).toBe('123');
  });

  it('should allow decimal values with leading zero', () => {
    const { getByPlaceholderText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    const input = getByPlaceholderText('0.00');

    fireEvent.changeText(input, '0.50');

    expect(input.props.value).toBe('0.50');
  });

  it('should limit decimal places to 2 digits', () => {
    const { getByPlaceholderText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    const input = getByPlaceholderText('0.00');

    fireEvent.changeText(input, '123.999');

    expect(input.props.value).toBe('123.99');
  });

  it('should prevent multiple decimal points', () => {
    const { getByPlaceholderText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    const input = getByPlaceholderText('0.00');

    fireEvent.changeText(input, '1.2.3');

    expect(input.props.value).toBe('1.23');
  });

  it('should format input with thousand separators', () => {
    const { getByPlaceholderText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    const input = getByPlaceholderText('0.00');

    fireEvent.changeText(input, '5000');

    expect(input.props.value).toBe('5,000');
  });

  it('should format input with thousand separators and decimals', () => {
    const { getByPlaceholderText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    const input = getByPlaceholderText('0.00');

    fireEvent.changeText(input, '5000.50');

    expect(input.props.value).toBe('5,000.50');
  });

  it('should only accept numeric characters and decimal point', () => {
    const { getByPlaceholderText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    const input = getByPlaceholderText('0.00');

    fireEvent.changeText(input, 'abc123.45def');

    expect(input.props.value).toBe('123.45');
  });

  it('should not navigate when input is empty', () => {
    const { getByText } = render(<AmountScreen navigation={mockNavigation} />);

    const button = getByText('Continuar');
    fireEvent.press(button);

    expect(mockNavigation.navigate).not.toHaveBeenCalled();
  });

  it('should not navigate when amount is zero', () => {
    const { getByPlaceholderText, getByText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    const input = getByPlaceholderText('0.00');
    fireEvent.changeText(input, '0');

    const button = getByText('Continuar');
    fireEvent.press(button);

    expect(mockNavigation.navigate).not.toHaveBeenCalled();
  });

  it('should navigate when valid amount is entered', () => {
    const { getByPlaceholderText, getByText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    const input = getByPlaceholderText('0.00');
    fireEvent.changeText(input, '100');

    const button = getByText('Continuar');
    fireEvent.press(button);

    expect(mockSetAmount).toHaveBeenCalledWith('100');
    expect(mockNavigation.navigate).toHaveBeenCalledWith('Recipient');
  });

  it('should show error when amount exceeds balance', () => {
    const { getByPlaceholderText, getByText, getAllByText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    const input = getByPlaceholderText('0.00');
    fireEvent.changeText(input, '15000');

    const button = getByText('Continuar');
    fireEvent.press(button);

    const errorTexts = getAllByText(/saldo/i);
    expect(errorTexts.length).toBeGreaterThan(1);
  });

  it('shows the insufficient balance error while the user types, before continuing', () => {
    const { getByPlaceholderText, getByText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    fireEvent.changeText(getByPlaceholderText('0.00'), '15000');

    expect(getByText('Saldo insuficiente')).toBeTruthy();
    expect(mockNavigation.navigate).not.toHaveBeenCalled();
  });

  it('disables continue while the amount exceeds the balance', () => {
    const { getByPlaceholderText, getByTestId } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    fireEvent.changeText(getByPlaceholderText('0.00'), '15000');

    expect(getByTestId('amount-continue').props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true }),
    );
  });

  it('does not validate the amount while typing when the wallet balance is loading', () => {
    (useWalletLoading as jest.Mock).mockReturnValue(true);
    const { getByPlaceholderText, queryByText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    fireEvent.changeText(getByPlaceholderText('0.00'), '15000');

    expect(queryByText('Saldo insuficiente')).toBeNull();
  });

  it('should navigate to Recipient screen when valid amount is submitted', () => {
    const { getByPlaceholderText, getByText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    const input = getByPlaceholderText('0.00');
    fireEvent.changeText(input, '500');

    const button = getByText('Continuar');
    fireEvent.press(button);

    expect(mockSetAmount).toHaveBeenCalledWith('500');
    expect(mockNavigation.navigate).toHaveBeenCalledWith('Recipient');
  });

  it('should clear error when user starts typing again', () => {
    const { getByPlaceholderText, getByText, queryAllByText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    const input = getByPlaceholderText('0.00');
    fireEvent.changeText(input, '15000');

    const button = getByText('Continuar');
    fireEvent.press(button);

    let errorTexts = queryAllByText(/saldo/i);
    expect(errorTexts.length).toBeGreaterThan(1);

    fireEvent.changeText(input, '500');

    errorTexts = queryAllByText(/saldo/i);
    expect(errorTexts.length).toBe(1);
  });

  it('shows the balance error with a retry and does not continue while the balance failed', () => {
    (useWalletBalance as jest.Mock).mockReturnValue({
      balance: 0,
      error: 'Error al cargar los datos de la wallet.',
      handleRetry: mockHandleBalanceRetry,
    });
    const { getByTestId, getByText, queryByText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    expect(getByText('No pudimos cargar tu saldo')).toBeTruthy();
    expect(queryByText(/10,000\.00/)).toBeNull();

    fireEvent.changeText(getByTestId('amount-input'), '20');
    fireEvent.press(getByTestId('amount-continue'));
    expect(mockNavigation.navigate).not.toHaveBeenCalled();

    fireEvent.press(getByTestId('balance-retry'));
    expect(mockHandleBalanceRetry).toHaveBeenCalledTimes(1);
  });

  it('shows a skeleton instead of the balance while the balance is loading', () => {
    (useWalletLoading as jest.Mock).mockReturnValue(true);
    const { getByTestId, queryByText } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    expect(getByTestId('amount-balance-skeleton')).toBeTruthy();
    expect(queryByText(/10,000\.00/)).toBeNull();
  });

  it('does not validate or continue while the wallet balance is loading', () => {
    (useWalletLoading as jest.Mock).mockReturnValue(true);
    const { getByTestId } = render(
      <AmountScreen navigation={mockNavigation} />,
    );

    fireEvent.changeText(getByTestId('amount-input'), '20');
    fireEvent.press(getByTestId('amount-continue'));

    expect(mockSetAmount).not.toHaveBeenCalled();
    expect(mockNavigation.navigate).not.toHaveBeenCalled();
  });

  describe('Integración con Hook de Timeout', () => {
    it('should initialize timeout hook on mount', () => {
      render(<AmountScreen navigation={mockNavigation} />);

      expect(useInactivityTimeout).toHaveBeenCalledWith({
        timeoutMs: 60000,
        onTimeout: expect.any(Function),
        enabled: true,
      });
    });

    it('should call resetTimer when user types in input', () => {
      const { getByPlaceholderText } = render(
        <AmountScreen navigation={mockNavigation} />,
      );

      const input = getByPlaceholderText('0.00');
      fireEvent.changeText(input, '100');

      expect(mockResetTimer).toHaveBeenCalled();
    });

    it('should call resetTimer when continue button is pressed', () => {
      const { getByPlaceholderText, getByText } = render(
        <AmountScreen navigation={mockNavigation} />,
      );

      const input = getByPlaceholderText('0.00');
      fireEvent.changeText(input, '100');

      const button = getByText('Continuar');
      fireEvent.press(button);

      expect(mockResetTimer).toHaveBeenCalledTimes(2);
    });

    it('should navigate to Timeout screen when timeout occurs', () => {
      render(<AmountScreen navigation={mockNavigation} />);

      mockOnTimeout();

      expect(mockNavigation.replace).toHaveBeenCalledWith('Timeout');
    });
  });
});
