import { GetBalanceUseCase } from './GetBalanceUseCase';
import { MXN, Money } from '@shared/domain';
import { Wallet } from '@contexts/wallet/domain/entities/Wallet/Wallet';
import { type IWalletStateRepository } from '@contexts/wallet/domain/repositories/IWalletStateRepository/IWalletStateRepository';

describe('GetBalanceUseCase', () => {
  it('returns the wallet balance as money', () => {
    const balance = Money.fromCents(583501, MXN).getOrThrow();
    const walletState: IWalletStateRepository = {
      getWallet: jest.fn().mockReturnValue(new Wallet(balance)),
      saveWallet: jest.fn(),
    };

    const result = new GetBalanceUseCase(walletState).execute();

    expect(result.isOk()).toBe(true);
    expect(result.value).toBe(balance);
  });
});
