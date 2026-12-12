import { WalletGateway } from './WalletGateway';
import type { GetBalanceUseCase, RecordDebitUseCase } from '@contexts/wallet';
import { type WalletDebit } from '@contexts/transactions/domain/repositories/IWalletGateway/IWalletGateway';
import {
  DomainError,
  MXN,
  Money,
  Result,
  ValidationError,
} from '@shared/domain';

const pesos = (value: number): Money =>
  Money.fromPesos(value, MXN).getOrThrow();

const debit: WalletDebit = {
  id: 'TXN-1',
  amount: pesos(100),
  date: '2026-01-01T00:00:00.000Z',
  description: 'Transferencia a Juan Pérez',
  recipientName: 'Juan Pérez',
};

describe('WalletGateway', () => {
  let getBalanceUseCase: jest.Mocked<GetBalanceUseCase>;
  let recordDebitUseCase: jest.Mocked<RecordDebitUseCase>;
  let gateway: WalletGateway;

  beforeEach(() => {
    getBalanceUseCase = {
      execute: jest.fn().mockReturnValue(Result.ok(5835.01)),
    } as unknown as jest.Mocked<GetBalanceUseCase>;
    recordDebitUseCase = {
      execute: jest.fn().mockReturnValue(Result.ok(undefined)),
    } as unknown as jest.Mocked<RecordDebitUseCase>;
    gateway = new WalletGateway(getBalanceUseCase, recordDebitUseCase);
  });

  describe('getBalance', () => {
    it('returns the balance as money in MXN', () => {
      const result = gateway.getBalance();

      expect(result.isOk()).toBe(true);
      expect(result.value?.cents).toBe(583501);
      expect(result.value?.currency).toBe(MXN);
    });

    it('fails with a validation error when the balance is not a finite number', () => {
      getBalanceUseCase.execute.mockReturnValue(Result.ok(NaN));

      const result = gateway.getBalance();

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(ValidationError);
    });
  });

  describe('recordDebit', () => {
    it('passes the debit to the use case with the amount in pesos and the recipient name', () => {
      const result = gateway.recordDebit(debit);

      expect(result.isOk()).toBe(true);
      expect(recordDebitUseCase.execute).toHaveBeenCalledWith({
        id: 'TXN-1',
        amount: 100,
        date: '2026-01-01T00:00:00.000Z',
        description: 'Transferencia a Juan Pérez',
        recipient: 'Juan Pérez',
      });
    });

    it('returns the failure of the use case', () => {
      const failure = new DomainError('Saldo insuficiente');
      recordDebitUseCase.execute.mockReturnValue(Result.fail<void>(failure));

      const result = gateway.recordDebit(debit);

      expect(result.error).toBe(failure);
    });
  });
});
