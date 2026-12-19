import { walletApi } from '@contexts/wallet/infrastructure/api/walletApi/walletApi';
import { MXN, Money, ValidationError } from '@shared/domain';
import { WalletApiRepository } from './WalletApiRepository';
import { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';
import { WalletConnectionError } from '@contexts/wallet/domain/errors/WalletConnectionError/WalletConnectionError';
import { WalletDataUnavailableError } from '@contexts/wallet/domain/errors/WalletDataUnavailableError/WalletDataUnavailableError';

jest.mock('@contexts/wallet/infrastructure/api/walletApi/walletApi');

const getBalance = walletApi.getBalance as jest.Mock;
const getTransactions = walletApi.getTransactions as jest.Mock;
const recordDebit = walletApi.recordDebit as jest.Mock;

const moneyInCents = (cents: number): Money =>
  Money.fromCents(cents, MXN).getOrThrow();

const apiTransaction = {
  id: '1',
  amountInCents: 125050,
  date: '2026-01-01T00:00:00.000Z',
  description: 'Pago recibido de Juan Pérez',
  type: 'in' as const,
  status: 'completed' as const,
  recipient: 'Juan Pérez',
};

describe('WalletApiRepository', () => {
  let repository: WalletApiRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    repository = new WalletApiRepository();
  });

  describe('getBalance', () => {
    it('maps the api balance to money', async () => {
      getBalance.mockResolvedValue({ success: true, balanceInCents: 583501 });

      const result = await repository.getBalance('1');

      expect(result.isOk()).toBe(true);
      expect(result.value?.cents).toBe(583501);
      expect(result.value?.currency).toBe(MXN);
    });

    it('passes the user id to the api', async () => {
      getBalance.mockResolvedValue({ success: true, balanceInCents: 0 });

      await repository.getBalance('1');

      expect(getBalance).toHaveBeenCalledWith('1');
    });

    it('maps an unsuccessful api response to WalletDataUnavailableError with the api message', async () => {
      getBalance.mockResolvedValue({
        success: false,
        balanceInCents: 0,
        error: 'API Error',
      });

      const result = await repository.getBalance('1');

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(WalletDataUnavailableError);
      expect(result.error?.message).toBe('API Error');
    });

    it('maps a non-integer balance in cents to a ValidationError without throwing', async () => {
      getBalance.mockResolvedValue({ success: true, balanceInCents: 10.5 });

      const result = await repository.getBalance('1');

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(ValidationError);
    });

    it('maps a thrown error to WalletConnectionError', async () => {
      getBalance.mockRejectedValue(new Error('Network error'));
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

      const result = await repository.getBalance('1');

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(WalletConnectionError);
      warn.mockRestore();
    });
  });

  describe('getTransactions', () => {
    it('maps the api movements to transaction entities', async () => {
      getTransactions.mockResolvedValue({
        success: true,
        transactions: [apiTransaction],
      });

      const result = await repository.getTransactions('1');

      expect(result.isOk()).toBe(true);
      expect(result.value).toEqual([
        new Transaction(
          '1',
          moneyInCents(125050),
          apiTransaction.date,
          apiTransaction.description,
          'in',
          'completed',
          'Juan Pérez',
        ),
      ]);
    });

    it('maps a movement with a non-integer amount in cents to a ValidationError without throwing', async () => {
      getTransactions.mockResolvedValue({
        success: true,
        transactions: [{ ...apiTransaction, amountInCents: 10.5 }],
      });

      const result = await repository.getTransactions('1');

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(ValidationError);
    });

    it('passes the user id to the api', async () => {
      getTransactions.mockResolvedValue({ success: true, transactions: [] });

      await repository.getTransactions('1');

      expect(getTransactions).toHaveBeenCalledWith('1');
    });

    it('maps an unsuccessful api response to WalletDataUnavailableError with the api message', async () => {
      getTransactions.mockResolvedValue({
        success: false,
        transactions: [],
        error: 'API Error',
      });

      const result = await repository.getTransactions('1');

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(WalletDataUnavailableError);
      expect(result.error?.message).toBe('API Error');
    });

    it('maps a thrown error to WalletConnectionError', async () => {
      getTransactions.mockRejectedValue(new Error('Network error'));
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

      const result = await repository.getTransactions('1');

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(WalletConnectionError);
      warn.mockRestore();
    });
  });

  describe('recordDebit', () => {
    const debit = {
      userId: '1',
      amount: moneyInCents(10000),
      transaction: new Transaction(
        'TXN-1',
        moneyInCents(10000),
        '2026-01-01T00:00:00.000Z',
        'Transferencia a Ana López',
        'out',
        'completed',
        'Ana López',
      ),
    };

    it('sends the amount in cents and the transaction to the api', async () => {
      recordDebit.mockResolvedValue({ success: true });

      const result = await repository.recordDebit(debit);

      expect(result.isOk()).toBe(true);
      expect(recordDebit).toHaveBeenCalledWith({
        userId: '1',
        amountInCents: 10000,
        transaction: {
          id: 'TXN-1',
          amountInCents: 10000,
          date: '2026-01-01T00:00:00.000Z',
          description: 'Transferencia a Ana López',
          type: 'out',
          status: 'completed',
          recipient: 'Ana López',
        },
      });
    });

    it('maps an unsuccessful api response to WalletDataUnavailableError and logs the rejection', async () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
      recordDebit.mockResolvedValue({
        success: false,
        error: 'Saldo insuficiente',
      });

      const result = await repository.recordDebit(debit);

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(WalletDataUnavailableError);
      expect(warn).toHaveBeenCalledWith('[wallet] debit record rejected');
      warn.mockRestore();
    });

    it('maps a thrown error to WalletConnectionError', async () => {
      recordDebit.mockRejectedValue(new Error('Network error'));

      const result = await repository.recordDebit(debit);

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(WalletConnectionError);
    });
  });
});
