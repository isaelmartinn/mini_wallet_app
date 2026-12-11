import { ValidationError } from '@shared/domain/errors';
import { Result } from '@shared/domain/result';

const COUNTRY_CODE = '+52';
const DIGITS_LENGTH = 10;

export class PhoneNumber {
  private constructor(readonly value: string) {}

  static create(value: string): Result<PhoneNumber> {
    const phone = value.trim();

    if (!phone) {
      return Result.fail(new ValidationError('El teléfono es requerido'));
    }

    if (!phone.startsWith(COUNTRY_CODE)) {
      return Result.fail(
        new ValidationError('El teléfono debe iniciar con +52'),
      );
    }

    const digits = phone.slice(COUNTRY_CODE.length);

    if (digits.length !== DIGITS_LENGTH) {
      return Result.fail(
        new ValidationError('El teléfono debe tener 10 dígitos después de +52'),
      );
    }

    if (!/^\d+$/.test(digits)) {
      return Result.fail(
        new ValidationError('El teléfono solo debe contener números'),
      );
    }

    return Result.ok(new PhoneNumber(phone));
  }

  equals(other: PhoneNumber): boolean {
    return this.value === other.value;
  }
}
