import React from 'react';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { type StackNavigationProp } from '@react-navigation/stack';
import { type AppStackParamList } from '@shared/presentation';
import { resetAppState } from '@core/testing/resetAppState/resetAppState';
import { seedAuthSession } from '@core/testing/seedAuthSession/seedAuthSession';
import { loadWalletData } from '@core/testing/loadWalletData/loadWalletData';
import {
  forceTransactionOutcome,
  type TransactionOutcome,
} from '@core/testing/forceRandomOutcome/forceRandomOutcome';
import { useTransactionFlowStore } from '@core/di/providers/TransactionsProvider/TransactionsProvider';
import { SummaryScreen } from '@contexts/transactions/presentation/screens/SummaryScreen/SummaryScreen';
import { ResultScreen } from '@contexts/transactions/presentation/screens/ResultScreen/ResultScreen';

const TRANSACTION_WAIT_MS = 5000;

interface OutcomeCase {
  outcome: TransactionOutcome;
  message: string;
  canRetry: boolean;
}

const OUTCOME_CASES: OutcomeCase[] = [
  {
    outcome: 'success',
    message: 'Tu dinero ha sido enviado correctamente',
    canRetry: false,
  },
  {
    outcome: 'insufficientFunds',
    message: 'No tienes saldo suficiente para completar esta transacción',
    canRetry: false,
  },
  {
    outcome: 'networkError',
    message: 'Error de conexión. Por favor, intenta nuevamente',
    canRetry: true,
  },
  {
    outcome: 'timeout',
    message: 'La transacción tardó demasiado. Intenta de nuevo',
    canRetry: true,
  },
  {
    outcome: 'unknown',
    message: 'Ocurrió un error inesperado. Por favor, intenta más tarde',
    canRetry: false,
  },
];

const confirmSummary = async (outcome: TransactionOutcome): Promise<void> => {
  forceTransactionOutcome(outcome);
  const navigation = {
    navigate: jest.fn(),
    addListener: jest.fn(() => jest.fn()),
  } as unknown as StackNavigationProp<AppStackParamList, 'Summary'>;
  const summary = render(<SummaryScreen navigation={navigation} />);

  fireEvent.press(screen.getByText('Confirmar transacción'));

  await waitFor(
    () => expect(navigation.navigate).toHaveBeenCalledWith('Result'),
    {
      timeout: TRANSACTION_WAIT_MS,
    },
  );
  summary.unmount();
};

const resultNavigation = {
  navigate: jest.fn(),
  reset: jest.fn(),
  addListener: jest.fn(() => jest.fn()),
} as unknown as StackNavigationProp<AppStackParamList, 'Result'>;

describe('Result screen', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    await resetAppState();
    await seedAuthSession();
    forceTransactionOutcome('success');
    await loadWalletData();
    useTransactionFlowStore.getState().setAmount('20');
    useTransactionFlowStore.getState().setRecipient('Ana López', '5512345678');
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it.each(OUTCOME_CASES)(
    'shows the result for the $outcome outcome',
    async ({ outcome, message, canRetry }) => {
      await confirmSummary(outcome);

      render(<ResultScreen navigation={resultNavigation} />);

      const hasRetry = screen.queryByText('Reintentar') !== null;

      expect(screen.getByText(message)).toBeTruthy();
      expect(hasRetry).toBe(canRetry);
    },
  );

  it.each(OUTCOME_CASES.filter(item => item.canRetry))(
    'retries a $outcome outcome and shows the success result',
    async ({ outcome }) => {
      await confirmSummary(outcome);
      render(<ResultScreen navigation={resultNavigation} />);

      forceTransactionOutcome('success');
      fireEvent.press(screen.getByText('Reintentar'));

      expect(
        await screen.findByText(
          'Tu dinero ha sido enviado correctamente',
          undefined,
          { timeout: TRANSACTION_WAIT_MS },
        ),
      ).toBeTruthy();
    },
  );
});
