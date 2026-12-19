import { Result } from '@shared/domain';
import type { Money } from '@shared/domain';
import type { IWalletStateRepository } from '@contexts/wallet/domain/repositories/IWalletStateRepository/IWalletStateRepository';

export class GetBalanceUseCase {
  constructor(private readonly walletState: IWalletStateRepository) {}

  execute(): Result<Money> {
    return Result.ok(this.walletState.getWallet().balance);
  }
}
