import { WalletGateway } from './WalletGateway';
import type { GetBalanceUseCase, RecordDebitUseCase } from '@contexts/wallet';
import { type WalletDebit } from '@contexts/transactions/domain/repositories/IWalletGateway/IWalletGateway';
import {
  TransactionErrorType,
  TransactionFailedError,
} from '@contexts/transactions/domain/errors/TransactionFailedError/TransactionFailedError';
import {
  DomainError,
  MXN,
  Money,
  Result,
  ValidationError,
} from '@shared/domain';

const pesos = (value: number): Money =>
  Money.fromDecimalString(String(value), MXN).getOrThrow();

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
  let getCurrentUserId: jest.Mock<string | undefined, []>;
  let gateway: WalletGateway;

  beforeEach(() => {
    getBalanceUseCase = {
      execute: jest.fn().mockReturnValue(Result.ok(pesos(5835.01))),
    } as unknown as jest.Mocked<GetBalanceUseCase>;
    recordDebitUseCase = {
      execute: jest.fn().mockResolvedValue(Result.ok(undefined)),
    } as unknown as jest.Mocked<RecordDebitUseCase>;
    getCurrentUserId = jest.fn().mockReturnValue('1');
    gateway = new WalletGateway(
      getBalanceUseCase,
      recordDebitUseCase,
      getCurrentUserId,
    );
  });

  describe('getBalance', () => {
    it('returns the balance as money in MXN', () => {
      const result = gateway.getBalance();

      expect(result.isOk()).toBe(true);
      expect(result.value?.cents).toBe(583501);
      expect(result.value?.currency).toBe(MXN);
    });

    it('returns the failure of the balance use case', () => {
      const failure = new ValidationError('El monto no es válido');
      getBalanceUseCase.execute.mockReturnValue(Result.fail(failure));

      const result = gateway.getBalance();

      expect(result.error).toBe(failure);
    });
  });

  describe('recordDebit', () => {
    it('passes the current user and the debit to the use case with the amount in cents', async () => {
      const result = await gateway.recordDebit(debit);

      expect(result.isOk()).toBe(true);
      expect(recordDebitUseCase.execute).toHaveBeenCalledWith({
        userId: '1',
        id: 'TXN-1',
        amountInCents: 10000,
        date: '2026-01-01T00:00:00.000Z',
        description: 'Transferencia a Juan Pérez',
        recipient: 'Juan Pérez',
      });
    });

    it('returns the failure of the use case', async () => {
      const failure = new DomainError('Saldo insuficiente');
      recordDebitUseCase.execute.mockResolvedValue(Result.fail<void>(failure));

      const result = await gateway.recordDebit(debit);

      expect(result.error).toBe(failure);
    });

    it('fails without recording the debit when there is no user session', async () => {
      getCurrentUserId.mockReturnValue(undefined);

      const result = await gateway.recordDebit(debit);

      expect(result.error).toBeInstanceOf(TransactionFailedError);
      expect(result.error).toMatchObject({
        errorType: TransactionErrorType.UNKNOWN,
      });
      expect(recordDebitUseCase.execute).not.toHaveBeenCalled();
    });
  });
});
