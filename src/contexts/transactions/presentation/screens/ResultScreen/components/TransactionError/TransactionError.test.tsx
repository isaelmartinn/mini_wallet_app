import React from 'react';
import { ActivityIndicator } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { AlertCircle, Clock, WifiOff, XCircle } from 'lucide-react-native';
import { TransactionError } from './TransactionError';
import { TransactionErrorType } from '@contexts/transactions/domain/errors/TransactionFailedError/TransactionFailedError';

describe('TransactionError', () => {
  const mockProps = {
    errorType: TransactionErrorType.NETWORK_ERROR,
    errorMessage: 'Error de conexión',
    canRetry: true,
    isProcessing: false,
    onRetry: jest.fn(),
    onGoHome: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly with retry option', () => {
    const { getByText } = render(<TransactionError {...mockProps} />);

    expect(getByText('Transacción fallida')).toBeTruthy();
    expect(getByText('Error de conexión')).toBeTruthy();
    expect(getByText('Reintentar')).toBeTruthy();
    expect(getByText('Volver al inicio')).toBeTruthy();
  });

  it('renders correctly without retry option', () => {
    const { getByText, queryByText } = render(
      <TransactionError {...mockProps} canRetry={false} />,
    );

    expect(getByText('Transacción fallida')).toBeTruthy();
    expect(queryByText('Reintentar')).toBeNull();
    expect(getByText('Volver al inicio')).toBeTruthy();
  });

  it('calls onRetry when retry button is pressed', () => {
    const { getByText } = render(<TransactionError {...mockProps} />);

    fireEvent.press(getByText('Reintentar'));
    expect(mockProps.onRetry).toHaveBeenCalledTimes(1);
  });

  it('calls onGoHome when home button is pressed', () => {
    const { getByText } = render(<TransactionError {...mockProps} />);

    fireEvent.press(getByText('Volver al inicio'));
    expect(mockProps.onGoHome).toHaveBeenCalledTimes(1);
  });

  it('shows a loading retry button and blocks the other actions when processing', () => {
    const { getByTestId, queryByText, UNSAFE_getByType } = render(
      <TransactionError {...mockProps} isProcessing={true} />,
    );

    expect(queryByText('Reintentar')).toBeNull();
    expect(UNSAFE_getByType(ActivityIndicator)).toBeTruthy();

    fireEvent.press(getByTestId('transaction-retry'));
    fireEvent.press(getByTestId('transaction-go-home'));
    expect(mockProps.onRetry).not.toHaveBeenCalled();
    expect(mockProps.onGoHome).not.toHaveBeenCalled();
  });

  it('renders correct icon for INSUFFICIENT_FUNDS error', () => {
    const { getByText } = render(
      <TransactionError
        {...mockProps}
        errorType={TransactionErrorType.INSUFFICIENT_FUNDS}
      />,
    );

    expect(getByText('Transacción fallida')).toBeTruthy();
  });

  it('renders correct icon for TIMEOUT error', () => {
    const { getByText } = render(
      <TransactionError
        {...mockProps}
        errorType={TransactionErrorType.TIMEOUT}
      />,
    );

    expect(getByText('Transacción fallida')).toBeTruthy();
  });

  describe('Icon by error type', () => {
    it.each([
      [TransactionErrorType.NETWORK_ERROR, WifiOff],
      [TransactionErrorType.INSUFFICIENT_FUNDS, AlertCircle],
      [TransactionErrorType.TIMEOUT, Clock],
      [TransactionErrorType.UNKNOWN, XCircle],
    ])('renders the icon for %s', (errorType, Icon) => {
      const { UNSAFE_getByType } = render(
        <TransactionError {...mockProps} errorType={errorType} />,
      );

      expect(UNSAFE_getByType(Icon)).toBeTruthy();
    });
  });
});
