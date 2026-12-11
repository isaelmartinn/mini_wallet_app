import {
  RecordDebitUseCase,
  type RecordDebitInput,
} from './RecordDebitUseCase';
import { MXN, Money } from '@shared/domain';
import { Wallet } from '@contexts/wallet/domain/entities/Wallet/Wallet';
import { type IWalletStateRepository } from '@contexts/wallet/domain/repositories/IWalletStateRepository/IWalletStateRepository';

const input: RecordDebitInput = {
  id: 'TXN-1',
  amount: 100,
  date: '2026-01-01T00:00:00.000Z',
  description: 'Transferencia a Juan Pérez',
  recipient: 'Juan Pérez',
};

describe('RecordDebitUseCase', () => {
  let walletState: jest.Mocked<IWalletStateRepository>;

  beforeEach(() => {
    walletState = {
      getWallet: jest
        .fn()
        .mockReturnValue(new Wallet(Money.fromPesos(1000, MXN).getOrThrow())),
      saveWallet: jest.fn(),
    };
  });

  it('subtracts the amount from the balance and records the transaction', () => {
    const result = new RecordDebitUseCase(walletState).execute(input);

    expect(result.isOk()).toBe(true);
    const saved = walletState.saveWallet.mock.calls[0][0];
    expect(saved.balance.toPesos()).toBe(900);
    expect(saved.transactions).toHaveLength(1);
    expect(saved.transactions[0]).toMatchObject({
      id: 'TXN-1',
      amount: 100,
      type: 'out',
      status: 'completed',
      recipient: 'Juan Pérez',
    });
  });

  it('does not save the wallet when the amount is not valid', () => {
    const result = new RecordDebitUseCase(walletState).execute({
      ...input,
      amount: NaN,
    });

    expect(result.isFail()).toBe(true);
    expect(walletState.saveWallet).not.toHaveBeenCalled();
  });
});
