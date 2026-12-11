import { TransactionsApiRepository } from './TransactionsApiRepository';
import { transactionsApi } from '@contexts/transactions/infrastructure/api/transactionsApi/transactionsApi';
import { AccountOrPhone } from '@contexts/transactions/domain/value-objects/AccountOrPhone/AccountOrPhone';
import { Recipient } from '@contexts/transactions/domain/value-objects/Recipient/Recipient';
import { RecipientName } from '@contexts/transactions/domain/value-objects/RecipientName/RecipientName';
import {
  TransactionErrorType,
  TransactionFailedError,
} from '@contexts/transactions/domain/errors/TransactionFailedError/TransactionFailedError';
import { MXN, Money } from '@shared/domain';

jest.mock(
  '@contexts/transactions/infrastructure/api/transactionsApi/transactionsApi',
);

const sendMoney = transactionsApi.sendMoney as jest.Mock;

const amount = Money.fromPesos(100, MXN).getOrThrow();
const recipient = new Recipient(
  RecipientName.create('Juan Pérez').getOrThrow(),
  AccountOrPhone.create('1234567890').getOrThrow(),
);

describe('TransactionsApiRepository', () => {
  let repository: TransactionsApiRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    repository = new TransactionsApiRepository();
  });

  it('sends the amount in pesos and the recipient name', async () => {
    sendMoney.mockResolvedValue({ success: true, transactionId: 'TXN-1' });

    await repository.sendMoney(amount, recipient);

    expect(sendMoney).toHaveBeenCalledWith(100, 'Juan Pérez');
  });

  it('returns the transaction id when the api succeeds', async () => {
    sendMoney.mockResolvedValue({ success: true, transactionId: 'TXN-1' });

    const result = await repository.sendMoney(amount, recipient);

    expect(result.isOk()).toBe(true);
    expect(result.value).toEqual({ transactionId: 'TXN-1' });
  });

  it.each([
    ['INSUFFICIENT_FUNDS', TransactionErrorType.INSUFFICIENT_FUNDS],
    ['NETWORK_ERROR', TransactionErrorType.NETWORK_ERROR],
    ['TIMEOUT', TransactionErrorType.TIMEOUT],
    ['UNKNOWN', TransactionErrorType.UNKNOWN],
  ])(
    'maps the api error %s to the domain error type',
    async (apiError, expected) => {
      sendMoney.mockResolvedValue({
        success: false,
        errorType: apiError,
        errorMessage: 'api message',
      });

      const result = await repository.sendMoney(amount, recipient);

      expect(result.error).toBeInstanceOf(TransactionFailedError);
      expect((result.error as TransactionFailedError).errorType).toBe(expected);
    },
  );

  it('maps a failure without error type to UNKNOWN', async () => {
    sendMoney.mockResolvedValue({ success: false });

    const result = await repository.sendMoney(amount, recipient);

    expect((result.error as TransactionFailedError).errorType).toBe(
      TransactionErrorType.UNKNOWN,
    );
  });

  it('maps a success without transaction id to UNKNOWN', async () => {
    sendMoney.mockResolvedValue({ success: true });

    const result = await repository.sendMoney(amount, recipient);

    expect((result.error as TransactionFailedError).errorType).toBe(
      TransactionErrorType.UNKNOWN,
    );
  });

  it('maps a thrown error to UNKNOWN and logs only the error name', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    sendMoney.mockRejectedValue(new Error('network down'));

    const result = await repository.sendMoney(amount, recipient);

    expect((result.error as TransactionFailedError).errorType).toBe(
      TransactionErrorType.UNKNOWN,
    );
    expect(warn).toHaveBeenCalledWith('[transactions] send failed', 'Error');
    warn.mockRestore();
  });
});
