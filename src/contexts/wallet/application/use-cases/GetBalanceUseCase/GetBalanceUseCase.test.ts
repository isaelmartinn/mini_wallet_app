import { GetBalanceUseCase } from './GetBalanceUseCase';
import { MXN, Money } from '@shared/domain';
import { Wallet } from '@contexts/wallet/domain/entities/Wallet/Wallet';
import { type IWalletStateRepository } from '@contexts/wallet/domain/repositories/IWalletStateRepository/IWalletStateRepository';

describe('GetBalanceUseCase', () => {
  it('returns the wallet balance in pesos', () => {
    const walletState: IWalletStateRepository = {
      getWallet: jest
        .fn()
        .mockReturnValue(
          new Wallet(Money.fromPesos(5835.01, MXN).getOrThrow()),
        ),
      saveWallet: jest.fn(),
    };

    const result = new GetBalanceUseCase(walletState).execute();

    expect(result.isOk()).toBe(true);
    expect(result.value).toBe(5835.01);
  });
});
