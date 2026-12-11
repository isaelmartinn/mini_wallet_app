import { Result } from '@shared/domain/result';
import type { IWalletStateRepository } from '@contexts/wallet/domain';

export class GetBalanceUseCase {
  constructor(private readonly walletState: IWalletStateRepository) {}

  execute(): Result<number> {
    return Result.ok(this.walletState.getWallet().balance.toPesos());
  }
}
