import { ProcessTransactionUseCase } from './ProcessTransactionUseCase';
import {
  AccountOrPhone,
  InsufficientBalanceError,
  Recipient,
  RecipientName,
  RecipientRequiredError,
  TransactionDraft,
  TransactionErrorType,
  TransactionFailedError,
  TransactionValidationService,
  type IWalletGateway,
  type ITransactionsRepository,
} from '@contexts/transactions/domain';
import { Result } from '@shared/domain/result';
import { MXN, Money } from '@shared/domain/value-objects';

const pesos = (value: number): Money =>
  Money.fromPesos(value, MXN).getOrThrow();

const recipient = new Recipient(
  RecipientName.create('Juan Pérez').getOrThrow(),
  AccountOrPhone.create('1234567890').getOrThrow(),
);

describe('ProcessTransactionUseCase', () => {
  let repository: jest.Mocked<ITransactionsRepository>;
  let walletGateway: jest.Mocked<IWalletGateway>;
  let useCase: ProcessTransactionUseCase;

  beforeEach(() => {
    repository = { sendMoney: jest.fn() };
    walletGateway = {
      getBalance: jest.fn().mockReturnValue(Result.ok(pesos(500))),
      recordDebit: jest.fn().mockReturnValue(Result.ok(undefined)),
    };
    useCase = new ProcessTransactionUseCase(
      repository,
      walletGateway,
      new TransactionValidationService(),
    );
  });

  it('fails without sending when there is no recipient', async () => {
    const result = await useCase.execute(
      new TransactionDraft(pesos(100), null),
    );

    expect(result.error).toBeInstanceOf(RecipientRequiredError);
    expect(repository.sendMoney).not.toHaveBeenCalled();
  });

  it('fails without sending when the amount exceeds the balance', async () => {
    const result = await useCase.execute(
      new TransactionDraft(pesos(600), recipient),
    );

    expect(result.error).toBeInstanceOf(InsufficientBalanceError);
    expect(repository.sendMoney).not.toHaveBeenCalled();
  });

  it('sends the money and debits the wallet once on success', async () => {
    repository.sendMoney.mockResolvedValue(
      Result.ok({ transactionId: 'TXN-123' }),
    );

    const result = await useCase.execute(
      new TransactionDraft(pesos(100), recipient),
    );

    expect(result.value).toEqual({ transactionId: 'TXN-123' });
    expect(repository.sendMoney).toHaveBeenCalledWith(pesos(100), recipient);
    expect(walletGateway.recordDebit).toHaveBeenCalledTimes(1);
    expect(walletGateway.recordDebit).toHaveBeenCalledWith({
      id: 'TXN-123',
      amount: pesos(100),
      date: expect.any(String),
      description: 'Transferencia a Juan Pérez',
      recipientName: 'Juan Pérez',
    });
  });

  it('does not debit the wallet when the transaction fails', async () => {
    repository.sendMoney.mockResolvedValue(
      Result.fail(
        new TransactionFailedError(TransactionErrorType.NETWORK_ERROR),
      ),
    );

    const result = await useCase.execute(
      new TransactionDraft(pesos(100), recipient),
    );

    expect(result.error).toBeInstanceOf(TransactionFailedError);
    expect(walletGateway.recordDebit).not.toHaveBeenCalled();
  });
});
