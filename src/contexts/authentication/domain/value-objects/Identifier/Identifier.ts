import { ValidationError } from '@shared/domain';
import { Result } from '@shared/domain';
import { Email } from '../Email/Email';
import { PhoneNumber } from '../PhoneNumber/PhoneNumber';

export class Identifier {
  private constructor(readonly value: string) {}

  static create(value: string): Result<Identifier> {
    const identifier = value.trim();

    if (!identifier) {
      return Result.fail(new ValidationError('Este campo es requerido'));
    }

    if (identifier.startsWith('+52') || /^\d/.test(identifier)) {
      return PhoneNumber.create(identifier).map(
        phone => new Identifier(phone.value),
      );
    }

    return Email.create(identifier).map(email => new Identifier(email.value));
  }

  equals(other: Identifier): boolean {
    return this.value === other.value;
  }
}
