import { Result } from '@shared/domain';
import type { IWalletStateRepository } from '@contexts/wallet/domain/repositories/IWalletStateRepository/IWalletStateRepository';

export class GetBalanceUseCase {
  constructor(private readonly walletState: IWalletStateRepository) {}

  execute(): Result<number> {
    return Result.ok(this.walletState.getWallet().balance.toPesos());
  }
}
