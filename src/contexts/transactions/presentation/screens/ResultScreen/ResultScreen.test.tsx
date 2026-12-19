import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ResultScreen } from './ResultScreen';
import { useTransactionFlowStore } from '@core/di/providers/TransactionsProvider/TransactionsProvider';
import { AccountOrPhone } from '@contexts/transactions/domain/value-objects/AccountOrPhone/AccountOrPhone';
import { Recipient } from '@contexts/transactions/domain/value-objects/Recipient/Recipient';
import { RecipientName } from '@contexts/transactions/domain/value-objects/RecipientName/RecipientName';
import { TransactionDraft } from '@contexts/transactions/domain/entities/TransactionDraft/TransactionDraft';
import { TransactionErrorType } from '@contexts/transactions/domain/errors/TransactionFailedError/TransactionFailedError';
import { MXN, Money } from '@shared/domain';
import { AppStackParamList } from '@shared/presentation';

jest.mock('@core/di/providers/TransactionsProvider/TransactionsProvider');

const mockNavigation = {
  navigate: jest.fn(),
  reset: jest.fn(),
  addListener: jest.fn(() => jest.fn()),
} as unknown as StackNavigationProp<AppStackParamList, 'Result'>;

const draft = new TransactionDraft(
  Money.fromDecimalString('5000', MXN).getOrThrow(),
  new Recipient(
    RecipientName.create('Juan Pérez').getOrThrow(),
    AccountOrPhone.create('1234567890').getOrThrow(),
  ),
);

describe('ResultScreen', () => {
  const mockReset = jest.fn();
  const mockProcessTransaction = jest.fn();

  const mockFlow = (overrides: Record<string, unknown>) => {
    (useTransactionFlowStore as unknown as jest.Mock).mockReturnValue({
      result: null,
      draft,
      reset: mockReset,
      processTransaction: mockProcessTransaction,
      isProcessing: false,
      ...overrides,
    });
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Successful transaction', () => {
    beforeEach(() => {
      mockFlow({ result: { success: true, transactionId: 'TXN-123-abc' } });
    });

    it('should render success screen', () => {
      const { getByText } = render(
        <ResultScreen navigation={mockNavigation} />,
      );

      expect(getByText('¡Transacción exitosa!')).toBeTruthy();
      expect(getByText('Tu dinero ha sido enviado correctamente')).toBeTruthy();
    });

    it('should display transaction details with formatted amount', () => {
      const { getByText } = render(
        <ResultScreen navigation={mockNavigation} />,
      );

      expect(getByText('TXN-123-abc')).toBeTruthy();
      expect(getByText('Juan Pérez')).toBeTruthy();
      expect(getByText('$5,000.00')).toBeTruthy();
    });

    it('should navigate to Home when "Volver al inicio" is pressed', () => {
      const { getByText } = render(
        <ResultScreen navigation={mockNavigation} />,
      );

      fireEvent.press(getByText('Volver al inicio'));

      expect(mockReset).toHaveBeenCalled();
      expect(mockNavigation.reset).toHaveBeenCalledWith({
        index: 0,
        routes: [{ name: 'Home' }],
      });
    });

    it('should navigate to Amount screen when "Nueva transacción" is pressed', () => {
      const { getByText } = render(
        <ResultScreen navigation={mockNavigation} />,
      );

      fireEvent.press(getByText('Nueva transacción'));

      expect(mockReset).toHaveBeenCalled();
      expect(mockNavigation.reset).toHaveBeenCalledWith({
        index: 1,
        routes: [{ name: 'Home' }, { name: 'Amount' }],
      });
    });
  });

  describe('Failed transaction - Network Error', () => {
    beforeEach(() => {
      mockFlow({
        result: {
          success: false,
          errorType: TransactionErrorType.NETWORK_ERROR,
          errorMessage: 'Error de conexión. Por favor, intenta nuevamente',
        },
      });
    });

    it('should render error screen', () => {
      const { getByText } = render(
        <ResultScreen navigation={mockNavigation} />,
      );

      expect(getByText('Transacción fallida')).toBeTruthy();
      expect(
        getByText('Error de conexión. Por favor, intenta nuevamente'),
      ).toBeTruthy();
    });

    it('should show retry button for network error', () => {
      const { getByText } = render(
        <ResultScreen navigation={mockNavigation} />,
      );

      expect(getByText('Reintentar')).toBeTruthy();
    });

    it('should call processTransaction when retry is pressed', async () => {
      const { getByText } = render(
        <ResultScreen navigation={mockNavigation} />,
      );

      fireEvent.press(getByText('Reintentar'));

      await waitFor(() => {
        expect(mockProcessTransaction).toHaveBeenCalled();
      });
    });
  });

  describe('Failed transaction - Timeout', () => {
    beforeEach(() => {
      mockFlow({
        result: {
          success: false,
          errorType: TransactionErrorType.TIMEOUT,
          errorMessage: 'La transacción tardó demasiado. Intenta de nuevo',
        },
      });
    });

    it('should show retry button for timeout error', () => {
      const { getByText } = render(
        <ResultScreen navigation={mockNavigation} />,
      );

      expect(getByText('Reintentar')).toBeTruthy();
    });
  });

  describe('Failed transaction - Insufficient Funds', () => {
    beforeEach(() => {
      mockFlow({
        result: {
          success: false,
          errorType: TransactionErrorType.INSUFFICIENT_FUNDS,
          errorMessage:
            'No tienes saldo suficiente para completar esta transacción',
        },
      });
    });

    it('should not show retry button for insufficient funds', () => {
      const { queryByText } = render(
        <ResultScreen navigation={mockNavigation} />,
      );

      expect(queryByText('Reintentar')).toBeNull();
    });

    it('should show only "Volver al inicio" button', () => {
      const { getByText } = render(
        <ResultScreen navigation={mockNavigation} />,
      );

      expect(getByText('Volver al inicio')).toBeTruthy();
    });
  });

  describe('Without result yet', () => {
    beforeEach(() => {
      mockFlow({ result: null });
    });

    it('should show the loading text until the transaction has a result', () => {
      const { getByText, queryByText } = render(
        <ResultScreen navigation={mockNavigation} />,
      );

      expect(getByText('Cargando...')).toBeTruthy();
      expect(queryByText('Transacción fallida')).toBeNull();
      expect(queryByText('¡Transacción exitosa!')).toBeNull();
    });
  });

  describe('Processing state', () => {
    beforeEach(() => {
      mockFlow({
        result: {
          success: false,
          errorType: TransactionErrorType.NETWORK_ERROR,
          errorMessage: 'Error de conexión. Por favor, intenta nuevamente',
        },
        isProcessing: true,
      });
    });

    it('should keep the error visible and show a loading retry button', () => {
      const { getByText, queryByText, getByTestId } = render(
        <ResultScreen navigation={mockNavigation} />,
      );

      expect(getByText('Transacción fallida')).toBeTruthy();
      expect(
        getByText('Error de conexión. Por favor, intenta nuevamente'),
      ).toBeTruthy();
      expect(queryByText('Reintentar')).toBeNull();
      expect(getByTestId('transaction-retry')).toBeTruthy();
    });

    it('should not call processTransaction again while processing', () => {
      const { getByTestId } = render(
        <ResultScreen navigation={mockNavigation} />,
      );

      fireEvent.press(getByTestId('transaction-retry'));

      expect(mockProcessTransaction).not.toHaveBeenCalled();
    });

    it('should not navigate home while processing', () => {
      const { getByText } = render(
        <ResultScreen navigation={mockNavigation} />,
      );

      fireEvent.press(getByText('Volver al inicio'));

      expect(mockReset).not.toHaveBeenCalled();
      expect(mockNavigation.reset).not.toHaveBeenCalled();
    });
  });
});
