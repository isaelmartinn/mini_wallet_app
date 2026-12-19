import { ValidationError } from '@shared/domain/errors/ValidationError/ValidationError';
import { Result } from '@shared/domain/result/Result/Result';

const CENTS_PER_PESO = 100;
const DECIMAL_AMOUNT_PATTERN = /^(\d*)(?:\.(\d{0,2}))?$/;

export type Currency = 'MXN';

export const MXN: Currency = 'MXN';

export class Money {
  private constructor(readonly cents: number, readonly currency: Currency) {}

  static fromCents(cents: number, currency: Currency): Result<Money> {
    if (currency !== MXN) {
      return Result.fail(new ValidationError('La moneda no es válida'));
    }

    if (!Number.isSafeInteger(cents)) {
      return Result.fail(
        new ValidationError('El monto debe ser un número entero de centavos'),
      );
    }

    return Result.ok(new Money(cents, currency));
  }

  static fromDecimalString(text: string, currency: Currency): Result<Money> {
    const amount = text.trim();
    const match = DECIMAL_AMOUNT_PATTERN.exec(amount);

    if (!match || !/\d/.test(amount)) {
      return Result.fail(new ValidationError('El monto no es válido'));
    }

    const [, pesos = '', fraction = ''] = match;

    return Money.fromCents(
      Number(pesos) * CENTS_PER_PESO + Number(fraction.padEnd(2, '0')),
      currency,
    );
  }

  static zero(currency: Currency): Money {
    return new Money(0, currency);
  }

  toPesos(): number {
    return this.cents / CENTS_PER_PESO;
  }

  isPositive(): boolean {
    return this.cents > 0;
  }

  subtract(other: Money): Result<Money> {
    if (other.currency !== this.currency) {
      return Result.fail(
        new ValidationError('No se pueden restar montos de monedas distintas'),
      );
    }

    return Result.ok(new Money(this.cents - other.cents, this.currency));
  }

  add(other: Money): Result<Money> {
    if (other.currency !== this.currency) {
      return Result.fail(
        new ValidationError('No se pueden sumar montos de monedas distintas'),
      );
    }

    return Result.ok(new Money(this.cents + other.cents, this.currency));
  }

  exceeds(other: Money): Result<boolean> {
    if (other.currency !== this.currency) {
      return Result.fail(
        new ValidationError(
          'No se pueden comparar montos de monedas distintas',
        ),
      );
    }

    return Result.ok(this.cents > other.cents);
  }

  equals(other: Money): boolean {
    return this.cents === other.cents && this.currency === other.currency;
  }
}
