import { createTransactionFlowStore } from './transactionFlowStore';
import { ProcessTransactionUseCase } from '@contexts/transactions/application/use-cases/ProcessTransactionUseCase/ProcessTransactionUseCase';
import { SetAmountUseCase } from '@contexts/transactions/application/use-cases/SetAmountUseCase/SetAmountUseCase';
import { SetRecipientUseCase } from '@contexts/transactions/application/use-cases/SetRecipientUseCase/SetRecipientUseCase';
import {
  TransactionErrorType,
  TransactionFailedError,
} from '@contexts/transactions/domain/errors/TransactionFailedError/TransactionFailedError';
import { TransactionValidationService } from '@contexts/transactions/domain/services/TransactionValidationService/TransactionValidationService';
import { type IWalletGateway } from '@contexts/transactions/domain/repositories/IWalletGateway/IWalletGateway';
import { type ITransactionsRepository } from '@contexts/transactions/domain/repositories/ITransactionsRepository/ITransactionsRepository';
import { Result } from '@shared/domain';
import { MXN, Money } from '@shared/domain';

describe('transactionFlowStore', () => {
  let repository: jest.Mocked<ITransactionsRepository>;
  let walletGateway: jest.Mocked<IWalletGateway>;

  const buildStore = () => {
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
  };

  const fillDraft = (store: ReturnType<typeof buildStore>) => {
    store.getState().setAmount('100');
    store.getState().setRecipient('Juan Pérez', '1234567890');
  };

  beforeEach(() => {
    repository = { sendMoney: jest.fn() };
    walletGateway = {
      getBalance: jest
        .fn()
        .mockReturnValue(
          Result.ok(Money.fromDecimalString('1000', MXN).getOrThrow()),
        ),
      recordDebit: jest.fn().mockResolvedValue(Result.ok(undefined)),
    };
  });

  it('starts with an empty draft', () => {
    const { draft, isProcessing, result } = buildStore().getState();

    expect(draft.amount.toPesos()).toBe(0);
    expect(draft.recipient).toBeNull();
    expect(isProcessing).toBe(false);
    expect(result).toBeNull();
  });

  it('stores a valid amount in the draft', () => {
    const store = buildStore();

    expect(store.getState().setAmount('150').isOk()).toBe(true);
    expect(store.getState().draft.amount.toPesos()).toBe(150);
  });

  it('keeps the draft unchanged when the amount exceeds the balance', () => {
    walletGateway.getBalance.mockReturnValue(
      Result.ok(Money.fromDecimalString('100', MXN).getOrThrow()),
    );
    const store = buildStore();

    expect(store.getState().setAmount('150').isFail()).toBe(true);
    expect(store.getState().draft.amount.toPesos()).toBe(0);
  });

  it('stores a valid recipient in the draft', () => {
    const store = buildStore();

    store.getState().setRecipient('Juan Pérez', '1234567890');

    expect(store.getState().draft.recipient?.name.value).toBe('Juan Pérez');
    expect(store.getState().draft.recipient?.accountOrPhone.value).toBe(
      '1234567890',
    );
  });

  it('returns the field errors for an invalid recipient', () => {
    const store = buildStore();

    const result = store.getState().setRecipient('AB', '');

    expect(result.isFail()).toBe(true);
    expect(store.getState().draft.recipient).toBeNull();
  });

  it('processes a successful transaction', async () => {
    repository.sendMoney.mockResolvedValue(
      Result.ok({ transactionId: 'TXN-123' }),
    );
    const store = buildStore();
    fillDraft(store);

    const outcome = await store.getState().processTransaction();

    expect(outcome).toEqual({ success: true, transactionId: 'TXN-123' });
    expect(store.getState().result).toEqual(outcome);
    expect(store.getState().isProcessing).toBe(false);
    expect(walletGateway.recordDebit).toHaveBeenCalledTimes(1);
  });

  it('maps a failed transaction to the error type and message', async () => {
    repository.sendMoney.mockResolvedValue(
      Result.fail(
        new TransactionFailedError(TransactionErrorType.NETWORK_ERROR),
      ),
    );
    const store = buildStore();
    fillDraft(store);

    await store.getState().processTransaction();

    expect(store.getState().result).toEqual({
      success: false,
      errorType: TransactionErrorType.NETWORK_ERROR,
      errorMessage: 'Error de conexión. Por favor, intenta nuevamente',
    });
    expect(store.getState().isProcessing).toBe(false);
    expect(walletGateway.recordDebit).not.toHaveBeenCalled();
  });

  it('keeps the previous failed result while retrying', async () => {
    repository.sendMoney.mockResolvedValueOnce(
      Result.fail(
        new TransactionFailedError(TransactionErrorType.NETWORK_ERROR),
      ),
    );
    const store = buildStore();
    fillDraft(store);
    await store.getState().processTransaction();
    const failedResult = store.getState().result;

    let resultWhileRetrying: unknown;
    repository.sendMoney.mockImplementationOnce(async () => {
      resultWhileRetrying = store.getState().result;
      return Result.ok({ transactionId: 'TXN-456' });
    });
    await store.getState().processTransaction();

    expect(resultWhileRetrying).toEqual(failedResult);
    expect(store.getState().result).toEqual({
      success: true,
      transactionId: 'TXN-456',
    });
  });

  it('reports a missing recipient as an unknown error without sending', async () => {
    const store = buildStore();
    store.getState().setAmount('100');

    const outcome = await store.getState().processTransaction();

    expect(outcome.success).toBe(false);
    expect(outcome.errorType).toBe(TransactionErrorType.UNKNOWN);
    expect(outcome.errorMessage).toBe('Destinatario no válido');
    expect(repository.sendMoney).not.toHaveBeenCalled();
  });

  it('resets the store to its initial state', () => {
    const store = buildStore();
    fillDraft(store);

    store.getState().reset();

    expect(store.getState().draft.amount.toPesos()).toBe(0);
    expect(store.getState().draft.recipient).toBeNull();
    expect(store.getState().result).toBeNull();
    expect(store.getState().isProcessing).toBe(false);
  });
});
