import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { SummaryScreen } from './SummaryScreen';
import { useTransactionFlowStore } from '@core/di/providers/TransactionsProvider/TransactionsProvider';
import { createTransactionFlowStore } from '@contexts/transactions/presentation/store/transactionFlowStore/transactionFlowStore';
import { ProcessTransactionUseCase } from '@contexts/transactions/application/use-cases/ProcessTransactionUseCase/ProcessTransactionUseCase';
import { SetAmountUseCase } from '@contexts/transactions/application/use-cases/SetAmountUseCase/SetAmountUseCase';
import { SetRecipientUseCase } from '@contexts/transactions/application/use-cases/SetRecipientUseCase/SetRecipientUseCase';
import { TransactionValidationService } from '@contexts/transactions/domain/services/TransactionValidationService/TransactionValidationService';
import { type IWalletGateway } from '@contexts/transactions/domain/repositories/IWalletGateway/IWalletGateway';
import { type ITransactionsRepository } from '@contexts/transactions/domain/repositories/ITransactionsRepository/ITransactionsRepository';
import { type TransactionReceipt } from '@contexts/transactions/domain/entities/TransactionReceipt/TransactionReceipt';
import {
  TransactionErrorType,
  TransactionFailedError,
} from '@contexts/transactions/domain/errors/TransactionFailedError/TransactionFailedError';
import { Result } from '@shared/domain';
import { MXN, Money } from '@shared/domain';
import { AppStackParamList } from '@shared/presentation';

jest.mock(
  '@core/di/providers/TransactionsProvider/TransactionsProvider',
  () => ({
    useTransactionFlowStore: jest.fn(),
  }),
);

const mockUseTransactionFlowStore =
  useTransactionFlowStore as unknown as jest.Mock;

const mockNavigation = {
  navigate: jest.fn(),
  addListener: jest.fn(() => jest.fn()),
} as unknown as StackNavigationProp<AppStackParamList, 'Summary'>;

const pesos = (value: number): Money =>
  Money.fromDecimalString(String(value), MXN).getOrThrow();

describe('SummaryScreen', () => {
  let repository: jest.Mocked<ITransactionsRepository>;
  let walletGateway: jest.Mocked<IWalletGateway>;
  let store: ReturnType<typeof buildStore>;

  function buildStore() {
    const validation = new TransactionValidationService();

    return createTransactionFlowStore({
      setAmountUseCase: new SetAmountUseCase(walletGateway, validation),
      setRecipientUseCase: new SetRecipientUseCase(validation),
      processTransactionUseCase: new ProcessTransactionUseCase(
        repository,
        walletGateway,
        validation,
      ),
    });
  }

  beforeEach(() => {
    jest.clearAllMocks();
    repository = { sendMoney: jest.fn() };
    walletGateway = {
      getBalance: jest.fn().mockReturnValue(Result.ok(pesos(1000))),
      recordDebit: jest.fn().mockResolvedValue(Result.ok(undefined)),
    };
    store = buildStore();
    store.getState().setAmount('250');
    store.getState().setRecipient('Juan Pérez', '1234567890');
    mockUseTransactionFlowStore.mockImplementation(store);
  });

  it('shows the recipient and the amount of the draft', () => {
    const { getByText, getAllByText } = render(
      <SummaryScreen navigation={mockNavigation} />,
    );

    expect(getByText('Resumen de transacción')).toBeTruthy();
    expect(getByText('Juan Pérez')).toBeTruthy();
    expect(getByText('1234567890')).toBeTruthy();
    expect(getAllByText(/250\.00/)).toHaveLength(2);
  });

  it('sends the draft and goes to the result screen when confirmed', async () => {
    repository.sendMoney.mockResolvedValue(
      Result.ok({ transactionId: 'TXN-1' }),
    );
    const { getByText } = render(<SummaryScreen navigation={mockNavigation} />);

    fireEvent.press(getByText('Confirmar transacción'));

    await waitFor(() =>
      expect(mockNavigation.navigate).toHaveBeenCalledWith('Result'),
    );
    expect(repository.sendMoney).toHaveBeenCalledWith(
      pesos(250),
      store.getState().draft.recipient,
    );
    expect(walletGateway.recordDebit).toHaveBeenCalledTimes(1);
  });

  it('disables the confirm button while the transaction is processed', async () => {
    let resolveSend: (value: Result<TransactionReceipt>) => void = () => {};
    repository.sendMoney.mockReturnValue(
      new Promise(resolve => {
        resolveSend = resolve;
      }),
    );
    const { getByText, queryByText } = render(
      <SummaryScreen navigation={mockNavigation} />,
    );

    fireEvent.press(getByText('Confirmar transacción'));

    expect(getByText('Procesando...')).toBeTruthy();
    expect(queryByText('Confirmar transacción')).toBeNull();

    resolveSend(Result.ok({ transactionId: 'TXN-1' }));

    await waitFor(() =>
      expect(mockNavigation.navigate).toHaveBeenCalledWith('Result'),
    );
  });

  it('still goes to the result screen when the transaction fails', async () => {
    repository.sendMoney.mockResolvedValue(
      Result.fail(
        new TransactionFailedError(TransactionErrorType.NETWORK_ERROR),
      ),
    );
    const { getByText } = render(<SummaryScreen navigation={mockNavigation} />);

    fireEvent.press(getByText('Confirmar transacción'));

    await waitFor(() =>
      expect(mockNavigation.navigate).toHaveBeenCalledWith('Result'),
    );
    expect(store.getState().result).toEqual({
      success: false,
      errorType: TransactionErrorType.NETWORK_ERROR,
      errorMessage: 'Error de conexión. Por favor, intenta nuevamente',
    });
    expect(walletGateway.recordDebit).not.toHaveBeenCalled();
  });
});
