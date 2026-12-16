import { walletApi } from '@contexts/wallet/infrastructure/api/walletApi/walletApi';
import { MXN, Money, ValidationError } from '@shared/domain';
import { WalletApiRepository } from './WalletApiRepository';
import { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';
import { WalletConnectionError } from '@contexts/wallet/domain/errors/WalletConnectionError/WalletConnectionError';
import { WalletDataUnavailableError } from '@contexts/wallet/domain/errors/WalletDataUnavailableError/WalletDataUnavailableError';

jest.mock('@contexts/wallet/infrastructure/api/walletApi/walletApi');

const getWalletData = walletApi.getWalletData as jest.Mock;
const recordDebit = walletApi.recordDebit as jest.Mock;

const apiTransaction = {
  id: '1',
  amount: 1250.5,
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

  it('maps the api response to a wallet entity', async () => {
    getWalletData.mockResolvedValue({
      success: true,
      balanceInCents: 583501,
      transactions: [apiTransaction],
    });

    const result = await repository.getWallet('1');

    expect(result.isOk()).toBe(true);
    expect(result.value?.balance.cents).toBe(583501);
    expect(result.value?.transactions).toEqual([
      new Transaction(
        '1',
        1250.5,
        apiTransaction.date,
        apiTransaction.description,
        'in',
        'completed',
        'Juan Pérez',
      ),
    ]);
  });

  it('passes the user id to the api', async () => {
    getWalletData.mockResolvedValue({
      success: true,
      balanceInCents: 0,
      transactions: [],
    });

    await repository.getWallet('1');

    expect(getWalletData).toHaveBeenCalledWith('1');
  });

  it('maps an unsuccessful api response to WalletDataUnavailableError with the api message', async () => {
    getWalletData.mockResolvedValue({
      success: false,
      balanceInCents: 0,
      transactions: [],
      error: 'API Error',
    });

    const result = await repository.getWallet('1');

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(WalletDataUnavailableError);
    expect(result.error?.message).toBe('API Error');
  });

  it('maps a non-integer balance in cents to a ValidationError without throwing', async () => {
    getWalletData.mockResolvedValue({
      success: true,
      balanceInCents: 10.5,
      transactions: [],
    });

    const result = await repository.getWallet('1');

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(ValidationError);
  });

  it('maps a thrown error to WalletConnectionError', async () => {
    getWalletData.mockRejectedValue(new Error('Network error'));

    const result = await repository.getWallet('1');

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(WalletConnectionError);
  });

  describe('recordDebit', () => {
    const debit = {
      userId: '1',
      amount: Money.fromPesos(100, MXN).getOrThrow(),
      transaction: new Transaction(
        'TXN-1',
        100,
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
          amount: 100,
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
