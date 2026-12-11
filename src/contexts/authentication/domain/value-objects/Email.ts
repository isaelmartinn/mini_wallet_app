import { ValidationError } from '@shared/domain/errors';
import { Result } from '@shared/domain/result';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class Email {
  private constructor(readonly value: string) {}

  static create(value: string): Result<Email> {
    const email = value.trim();

    if (!email) {
      return Result.fail(new ValidationError('El email es requerido'));
    }

    if (!EMAIL_REGEX.test(email)) {
      return Result.fail(
        new ValidationError('El formato del email no es válido'),
      );
    }

    return Result.ok(new Email(email));
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }
}
