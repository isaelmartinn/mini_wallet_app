import {
  RecordDebitUseCase,
  type RecordDebitInput,
} from './RecordDebitUseCase';
import { MXN, Money, Result, ValidationError } from '@shared/domain';
import { Wallet } from '@contexts/wallet/domain/entities/Wallet/Wallet';
import { InsufficientBalanceError } from '@contexts/wallet/domain/errors/InsufficientBalanceError/InsufficientBalanceError';
import { WalletConnectionError } from '@contexts/wallet/domain/errors/WalletConnectionError/WalletConnectionError';
import { type IWalletStateRepository } from '@contexts/wallet/domain/repositories/IWalletStateRepository/IWalletStateRepository';
import { type IWalletRepository } from '@contexts/wallet/domain/repositories/IWalletRepository/IWalletRepository';

const input: RecordDebitInput = {
  userId: '1',
  id: 'TXN-1',
  amountInCents: 10000,
  date: '2026-01-01T00:00:00.000Z',
  description: 'Transferencia a Juan Pérez',
  recipient: 'Juan Pérez',
};

describe('RecordDebitUseCase', () => {
  let walletState: jest.Mocked<IWalletStateRepository>;
  let walletRepository: jest.Mocked<IWalletRepository>;

  beforeEach(() => {
    walletState = {
      getWallet: jest
        .fn()
        .mockReturnValue(new Wallet(Money.fromCents(100000, MXN).getOrThrow())),
      saveWallet: jest.fn(),
    };
    walletRepository = {
      getBalance: jest.fn(),
      getTransactions: jest.fn(),
      recordDebit: jest.fn().mockResolvedValue(Result.ok(undefined)),
    };
  });

  it('records the debit in the api and saves the wallet with the transaction', async () => {
    const result = await new RecordDebitUseCase(
      walletState,
      walletRepository,
    ).execute(input);

    expect(result.isOk()).toBe(true);
    expect(walletRepository.recordDebit).toHaveBeenCalledWith(
      expect.objectContaining({ userId: '1' }),
    );
    const saved = walletState.saveWallet.mock.calls[0][0];
    expect(saved.balance.cents).toBe(90000);
    expect(saved.transactions).toHaveLength(1);
    expect(saved.transactions[0]).toMatchObject({
      id: 'TXN-1',
      type: 'out',
      status: 'completed',
      recipient: 'Juan Pérez',
    });
    expect(saved.transactions[0].amount.cents).toBe(10000);
  });

  it('does not call the api or save the wallet when the balance is insufficient', async () => {
    const result = await new RecordDebitUseCase(
      walletState,
      walletRepository,
    ).execute({ ...input, amountInCents: 200000 });

    expect(result.error).toBeInstanceOf(InsufficientBalanceError);
    expect(walletRepository.recordDebit).not.toHaveBeenCalled();
    expect(walletState.saveWallet).not.toHaveBeenCalled();
  });

  it('does not save the wallet when the api fails to record the debit', async () => {
    walletRepository.recordDebit.mockResolvedValue(
      Result.fail(new WalletConnectionError()),
    );

    const result = await new RecordDebitUseCase(
      walletState,
      walletRepository,
    ).execute(input);

    expect(result.error).toBeInstanceOf(WalletConnectionError);
    expect(walletState.saveWallet).not.toHaveBeenCalled();
  });

  it('does not save the wallet when the amount in cents is not an integer', async () => {
    const result = await new RecordDebitUseCase(
      walletState,
      walletRepository,
    ).execute({ ...input, amountInCents: 10.5 });

    expect(result.error).toBeInstanceOf(ValidationError);
    expect(walletRepository.recordDebit).not.toHaveBeenCalled();
    expect(walletState.saveWallet).not.toHaveBeenCalled();
  });
});
