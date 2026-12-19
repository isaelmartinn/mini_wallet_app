import {
  toAmountErrorMessage,
  toRecipientErrorMessages,
  toTransactionResult,
} from './transactionMessages';
import { AmountLimitExceededError } from '@contexts/transactions/domain/errors/AmountLimitExceededError/AmountLimitExceededError';
import { InsufficientBalanceError } from '@contexts/transactions/domain/errors/InsufficientBalanceError/InsufficientBalanceError';
import { InvalidAmountError } from '@contexts/transactions/domain/errors/InvalidAmountError/InvalidAmountError';
import { InvalidRecipientError } from '@contexts/transactions/domain/errors/InvalidRecipientError/InvalidRecipientError';
import { RecipientRequiredError } from '@contexts/transactions/domain/errors/RecipientRequiredError/RecipientRequiredError';
import {
  TransactionErrorType,
  TransactionFailedError,
} from '@contexts/transactions/domain/errors/TransactionFailedError/TransactionFailedError';
import { Result } from '@shared/domain';

describe('transactionMessages', () => {
  describe('toAmountErrorMessage', () => {
    it('maps a zero amount to its message', () => {
      expect(toAmountErrorMessage(new InvalidAmountError())).toBe(
        'El monto debe ser mayor a 0',
      );
    });

    it('maps an amount above the transfer limit to its message', () => {
      expect(toAmountErrorMessage(new AmountLimitExceededError())).toBe(
        'El monto máximo por transacción es $12,000.00',
      );
    });

    it('maps an amount above the balance to its message', () => {
      expect(toAmountErrorMessage(new InsufficientBalanceError())).toBe(
        'Saldo insuficiente',
      );
    });
  });

  describe('toRecipientErrorMessages', () => {
    it('maps each invalid field to its message', () => {
      const error = new InvalidRecipientError({
        name: 'TOO_SHORT',
        accountOrPhone: 'INVALID',
      });

      expect(toRecipientErrorMessages(error)).toEqual({
        name: 'El nombre debe tener al menos 3 caracteres',
        accountOrPhone: 'Ingresa un número de teléfono válido (10 dígitos)',
      });
    });

    it('returns the required messages for empty fields', () => {
      const error = new InvalidRecipientError({
        name: 'REQUIRED',
        accountOrPhone: 'REQUIRED',
      });

      expect(toRecipientErrorMessages(error)).toEqual({
        name: 'El nombre es requerido',
        accountOrPhone: 'La cuenta o teléfono es requerido',
      });
    });
  });

  describe('toTransactionResult', () => {
    it('maps a receipt to a successful result', () => {
      expect(
        toTransactionResult(Result.ok({ transactionId: 'TXN-1' })),
      ).toEqual({ success: true, transactionId: 'TXN-1' });
    });

    it('maps a failed transaction to its error type and message', () => {
      const result = toTransactionResult(
        Result.fail(new TransactionFailedError(TransactionErrorType.TIMEOUT)),
      );

      expect(result).toEqual({
        success: false,
        errorType: TransactionErrorType.TIMEOUT,
        errorMessage: 'La transacción tardó demasiado. Intenta de nuevo',
      });
    });

    it('maps an insufficient balance to the insufficient funds type', () => {
      const result = toTransactionResult(
        Result.fail(new InsufficientBalanceError()),
      );

      expect(result.errorType).toBe(TransactionErrorType.INSUFFICIENT_FUNDS);
    });

    it('maps a missing recipient to the unknown type with its message', () => {
      const result = toTransactionResult(
        Result.fail(new RecipientRequiredError()),
      );

      expect(result).toEqual({
        success: false,
        errorType: TransactionErrorType.UNKNOWN,
        errorMessage: 'Destinatario no válido',
      });
    });
  });
});
