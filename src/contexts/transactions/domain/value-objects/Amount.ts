import { ValidationError } from '@shared/domain/errors';
import { Result } from '@shared/domain/result';

const CENTS_PER_PESO = 100;

export class Amount {
  private constructor(readonly cents: number) {}

  static fromPesos(pesos: number): Result<Amount> {
    if (!Number.isFinite(pesos)) {
      return Result.fail(new ValidationError('El monto no es válido'));
    }

    return Result.ok(new Amount(Math.round(pesos * CENTS_PER_PESO)));
  }

  static zero(): Amount {
    return new Amount(0);
  }

  isPositive(): boolean {
    return this.cents > 0;
  }

  exceeds(other: Amount): boolean {
    return this.cents > other.cents;
  }

  toPesos(): number {
    return this.cents / CENTS_PER_PESO;
  }

  equals(other: Amount): boolean {
    return this.cents === other.cents;
  }
}
