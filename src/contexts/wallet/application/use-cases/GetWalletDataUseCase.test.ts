import { GetWalletDataUseCase } from './GetWalletDataUseCase';
import { MXN, Money } from '@shared/domain/value-objects';
import {
  Wallet,
  WalletConnectionError,
  type IWalletRepository,
} from '@contexts/wallet/domain';
import { Result } from '@shared/domain/result';

describe('GetWalletDataUseCase', () => {
  let repository: jest.Mocked<IWalletRepository>;
  let useCase: GetWalletDataUseCase;

  beforeEach(() => {
    repository = {
      getWallet: jest.fn(),
    };
    useCase = new GetWalletDataUseCase(repository);
  });

  it('returns the wallet from the repository', async () => {
    const wallet = new Wallet(Money.fromPesos(5835.01, MXN).getOrThrow());
    repository.getWallet.mockResolvedValue(Result.ok(wallet));

    const result = await useCase.execute('1');

    expect(result.isOk()).toBe(true);
    expect(result.value).toBe(wallet);
  });

  it('passes the user id to the repository', async () => {
    repository.getWallet.mockResolvedValue(
      Result.ok(new Wallet(Money.zero(MXN))),
    );

    await useCase.execute('1');

    expect(repository.getWallet).toHaveBeenCalledWith('1');
  });

  it('returns the repository failure', async () => {
    const error = new WalletConnectionError();
    repository.getWallet.mockResolvedValue(Result.fail(error));

    const result = await useCase.execute(undefined);

    expect(result.isFail()).toBe(true);
    expect(result.error).toBe(error);
  });
});
