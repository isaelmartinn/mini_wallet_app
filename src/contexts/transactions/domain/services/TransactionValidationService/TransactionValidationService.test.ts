import { TransactionValidationService } from './TransactionValidationService';
import { ValidationError } from '@shared/domain';
import { MXN, Money } from '@shared/domain';
import { AmountLimitExceededError } from '@contexts/transactions/domain/errors/AmountLimitExceededError/AmountLimitExceededError';
import { InsufficientBalanceError } from '@contexts/transactions/domain/errors/InsufficientBalanceError/InsufficientBalanceError';
import { InvalidAmountError } from '@contexts/transactions/domain/errors/InvalidAmountError/InvalidAmountError';
import { InvalidRecipientError } from '@contexts/transactions/domain/errors/InvalidRecipientError/InvalidRecipientError';

const pesos = (value: number): Money =>
  Money.fromCents(value * 100, MXN).getOrThrow();

const fieldsOf = (error: unknown) => {
  expect(error).toBeInstanceOf(InvalidRecipientError);
  return (error as InvalidRecipientError).fields;
};

describe('TransactionValidationService', () => {
  const service = new TransactionValidationService();

  describe('validateAmount', () => {
    it('accepts a positive amount within the balance', () => {
      expect(service.validateAmount(pesos(100), pesos(500)).isOk()).toBe(true);
    });

    it('accepts an amount equal to the balance', () => {
      expect(service.validateAmount(pesos(500), pesos(500)).isOk()).toBe(true);
    });

    it('accepts an amount equal to the transfer limit when the balance covers it', () => {
      expect(service.validateAmount(pesos(12000), pesos(20000)).isOk()).toBe(
        true,
      );
    });

    it('rejects an amount above the transfer limit even when the balance covers it', () => {
      const result = service.validateAmount(
        Money.fromDecimalString('12000.01', MXN).getOrThrow(),
        pesos(20000),
      );

      expect(result.error).toBeInstanceOf(AmountLimitExceededError);
    });

    it('rejects a zero amount', () => {
      const result = service.validateAmount(pesos(0), pesos(500));

      expect(result.error).toBeInstanceOf(InvalidAmountError);
    });

    it('rejects a negative amount', () => {
      const result = service.validateAmount(pesos(-50), pesos(500));

      expect(result.error).toBeInstanceOf(InvalidAmountError);
    });

    it('rejects an amount in a different currency than the balance', () => {
      const usdBalance = { cents: 50000, currency: 'USD' } as unknown as Money;

      const result = service.validateAmount(pesos(100), usdBalance);

      expect(result.error).toBeInstanceOf(ValidationError);
    });

    it('rejects an amount above the balance', () => {
      const result = service.validateAmount(pesos(600), pesos(500));

      expect(result.error).toBeInstanceOf(InsufficientBalanceError);
    });
  });

  describe('validateRecipient', () => {
    it('accepts complete recipient data', () => {
      const result = service.validateRecipient('Juan Pérez', '1234567890');

      expect(result.isOk()).toBe(true);
      expect(result.value?.name.value).toBe('Juan Pérez');
      expect(result.value?.accountOrPhone.value).toBe('1234567890');
    });

    it('rejects an empty name', () => {
      const result = service.validateRecipient('', '1234567890');

      expect(fieldsOf(result.error)).toEqual({ name: 'REQUIRED' });
    });

    it('rejects a name with only spaces', () => {
      const result = service.validateRecipient('   ', '1234567890');

      expect(fieldsOf(result.error)).toEqual({ name: 'REQUIRED' });
    });

    it('rejects a name shorter than 3 characters', () => {
      const result = service.validateRecipient('AB', '1234567890');

      expect(fieldsOf(result.error)).toEqual({ name: 'TOO_SHORT' });
    });

    it('accepts a name with exactly 3 characters', () => {
      expect(service.validateRecipient('ABC', '1234567890').isOk()).toBe(true);
    });

    it('rejects an empty account', () => {
      const result = service.validateRecipient('Juan Pérez', '');

      expect(fieldsOf(result.error)).toEqual({ accountOrPhone: 'REQUIRED' });
    });

    it('rejects an account with only spaces', () => {
      const result = service.validateRecipient('Juan Pérez', '   ');

      expect(fieldsOf(result.error)).toEqual({ accountOrPhone: 'REQUIRED' });
    });

    it('reports both fields when both are empty', () => {
      const result = service.validateRecipient('', '');

      expect(fieldsOf(result.error)).toEqual({
        name: 'REQUIRED',
        accountOrPhone: 'REQUIRED',
      });
    });

    it('rejects a phone number shorter than 10 digits', () => {
      const result = service.validateRecipient('Juan Pérez', '123456789');

      expect(fieldsOf(result.error)).toEqual({ accountOrPhone: 'INVALID' });
    });

    it('rejects a phone number longer than 10 digits', () => {
      const result = service.validateRecipient('Juan Pérez', '12345678901');

      expect(fieldsOf(result.error)).toEqual({ accountOrPhone: 'INVALID' });
    });

    it('strips non-numeric characters before checking the length', () => {
      const result = service.validateRecipient('Juan Pérez', '123-456-7890');

      expect(result.isOk()).toBe(true);
      expect(result.value?.accountOrPhone.value).toBe('1234567890');
    });
  });
});
