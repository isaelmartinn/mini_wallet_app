import { FetchBalanceUseCase } from './FetchBalanceUseCase';
import { MXN, Money, Result } from '@shared/domain';
import { WalletConnectionError } from '@contexts/wallet/domain/errors/WalletConnectionError/WalletConnectionError';
import { type IWalletRepository } from '@contexts/wallet/domain/repositories/IWalletRepository/IWalletRepository';

describe('FetchBalanceUseCase', () => {
  let repository: jest.Mocked<IWalletRepository>;
  let useCase: FetchBalanceUseCase;

  beforeEach(() => {
    repository = {
      getBalance: jest.fn(),
      getTransactions: jest.fn(),
      recordDebit: jest.fn(),
    };
    useCase = new FetchBalanceUseCase(repository);
  });

  it('returns the balance from the repository', async () => {
    const balance = Money.fromDecimalString('5835.01', MXN).getOrThrow();
    repository.getBalance.mockResolvedValue(Result.ok(balance));

    const result = await useCase.execute('1');

    expect(result.isOk()).toBe(true);
    expect(result.value).toBe(balance);
  });

  it('passes the user id to the repository', async () => {
    repository.getBalance.mockResolvedValue(Result.ok(Money.zero(MXN)));

    await useCase.execute('1');

    expect(repository.getBalance).toHaveBeenCalledWith('1');
  });

  it('returns the repository failure', async () => {
    const error = new WalletConnectionError();
    repository.getBalance.mockResolvedValue(Result.fail(error));

    const result = await useCase.execute(undefined);

    expect(result.isFail()).toBe(true);
    expect(result.error).toBe(error);
  });
});
