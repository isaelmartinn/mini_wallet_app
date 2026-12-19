import type { Result } from '@shared/domain';
import type { DomainError } from '@shared/domain';
import { AmountLimitExceededError } from '@contexts/transactions/domain/errors/AmountLimitExceededError/AmountLimitExceededError';
import { InsufficientBalanceError } from '@contexts/transactions/domain/errors/InsufficientBalanceError/InsufficientBalanceError';
import { InvalidAmountError } from '@contexts/transactions/domain/errors/InvalidAmountError/InvalidAmountError';
import {
  InvalidRecipientError,
  type RecipientFieldError,
} from '@contexts/transactions/domain/errors/InvalidRecipientError/InvalidRecipientError';
import { RecipientRequiredError } from '@contexts/transactions/domain/errors/RecipientRequiredError/RecipientRequiredError';
import {
  TransactionErrorType,
  TransactionFailedError,
} from '@contexts/transactions/domain/errors/TransactionFailedError/TransactionFailedError';
import { type TransactionReceipt } from '@contexts/transactions/domain/entities/TransactionReceipt/TransactionReceipt';
import type { TransactionResult } from '@contexts/transactions/presentation/types';

export interface RecipientErrorMessages {
  name?: string;
  accountOrPhone?: string;
}

const TRANSACTION_ERROR_MESSAGES: Record<TransactionErrorType, string> = {
  [TransactionErrorType.INSUFFICIENT_FUNDS]:
    'No tienes saldo suficiente para completar esta transacción',
  [TransactionErrorType.NETWORK_ERROR]:
    'Error de conexión. Por favor, intenta nuevamente',
  [TransactionErrorType.TIMEOUT]:
    'La transacción tardó demasiado. Intenta de nuevo',
  [TransactionErrorType.UNKNOWN]:
    'Ocurrió un error inesperado. Por favor, intenta más tarde',
};

const RECIPIENT_NOT_VALID_MESSAGE = 'Destinatario no válido';

const nameMessage = (reason: RecipientFieldError): string =>
  reason === 'TOO_SHORT'
    ? 'El nombre debe tener al menos 3 caracteres'
    : 'El nombre es requerido';

const accountOrPhoneMessage = (reason: RecipientFieldError): string =>
  reason === 'INVALID'
    ? 'Ingresa un número de teléfono válido (10 dígitos)'
    : 'La cuenta o teléfono es requerido';

const failureType = (error?: DomainError): TransactionErrorType => {
  if (error instanceof TransactionFailedError) {
    return error.errorType;
  }

  return error instanceof InsufficientBalanceError
    ? TransactionErrorType.INSUFFICIENT_FUNDS
    : TransactionErrorType.UNKNOWN;
};

export const toAmountErrorMessage = (error?: DomainError): string => {
  if (error instanceof InsufficientBalanceError) {
    return 'Saldo insuficiente';
  }

  if (error instanceof AmountLimitExceededError) {
    return 'El monto máximo por transacción es $12,000.00';
  }

  return error instanceof InvalidAmountError
    ? 'El monto debe ser mayor a 0'
    : 'Ingresa un monto válido';
};

export const toRecipientErrorMessages = (
  error?: DomainError,
): RecipientErrorMessages => {
  if (!(error instanceof InvalidRecipientError)) {
    return {};
  }

  const { name, accountOrPhone } = error.fields;

  return {
    name: name ? nameMessage(name) : undefined,
    accountOrPhone: accountOrPhone
      ? accountOrPhoneMessage(accountOrPhone)
      : undefined,
  };
};

export const toTransactionResult = (
  result: Result<TransactionReceipt>,
): TransactionResult => {
  if (result.isOk() && result.value) {
    return { success: true, transactionId: result.value.transactionId };
  }

  if (result.error instanceof RecipientRequiredError) {
    return {
      success: false,
      errorType: TransactionErrorType.UNKNOWN,
      errorMessage: RECIPIENT_NOT_VALID_MESSAGE,
    };
  }

  const errorType = failureType(result.error);

  return {
    success: false,
    errorType,
    errorMessage: TRANSACTION_ERROR_MESSAGES[errorType],
  };
};
