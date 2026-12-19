import { FetchTransactionsUseCase } from './FetchTransactionsUseCase';
import { MXN, Money, Result } from '@shared/domain';
import { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';
import { WalletConnectionError } from '@contexts/wallet/domain/errors/WalletConnectionError/WalletConnectionError';
import { type IWalletRepository } from '@contexts/wallet/domain/repositories/IWalletRepository/IWalletRepository';

describe('FetchTransactionsUseCase', () => {
  let repository: jest.Mocked<IWalletRepository>;
  let useCase: FetchTransactionsUseCase;

  beforeEach(() => {
    repository = {
      getBalance: jest.fn(),
      getTransactions: jest.fn(),
      recordDebit: jest.fn(),
    };
    useCase = new FetchTransactionsUseCase(repository);
  });

  it('returns the movements from the repository', async () => {
    const transactions = [
      new Transaction(
        '1',
        Money.fromDecimalString('100', MXN).getOrThrow(),
        '2026-01-01T00:00:00.000Z',
        'Depósito mensual',
        'in',
        'completed',
      ),
    ];
    repository.getTransactions.mockResolvedValue(Result.ok(transactions));

    const result = await useCase.execute('1');

    expect(result.isOk()).toBe(true);
    expect(result.value).toBe(transactions);
  });

  it('passes the user id to the repository', async () => {
    repository.getTransactions.mockResolvedValue(Result.ok([]));

    await useCase.execute('1');

    expect(repository.getTransactions).toHaveBeenCalledWith('1');
  });

  it('returns the repository failure', async () => {
    const error = new WalletConnectionError();
    repository.getTransactions.mockResolvedValue(Result.fail(error));

    const result = await useCase.execute(undefined);

    expect(result.isFail()).toBe(true);
    expect(result.error).toBe(error);
  });
});
