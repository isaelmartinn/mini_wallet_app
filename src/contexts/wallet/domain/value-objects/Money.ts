import { ValidationError } from '@shared/domain/errors';
import { Result } from '@shared/domain/result';

const CENTS_PER_PESO = 100;

export class Money {
  private constructor(readonly cents: number) {}

  static fromCents(cents: number): Result<Money> {
    if (!Number.isInteger(cents)) {
      return Result.fail(
        new ValidationError('El monto debe ser un número entero de centavos'),
      );
    }

    return Result.ok(new Money(cents));
  }

  static fromPesos(pesos: number): Result<Money> {
    if (!Number.isFinite(pesos)) {
      return Result.fail(new ValidationError('El monto no es válido'));
    }

    return Money.fromCents(Math.round(pesos * CENTS_PER_PESO));
  }

  static zero(): Money {
    return new Money(0);
  }

  toPesos(): number {
    return this.cents / CENTS_PER_PESO;
  }

  subtract(other: Money): Money {
    return new Money(this.cents - other.cents);
  }

  equals(other: Money): boolean {
    return this.cents === other.cents;
  }
}
