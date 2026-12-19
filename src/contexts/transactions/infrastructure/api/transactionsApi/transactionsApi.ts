export type ForcedTransactionOutcome =
  | 'SUCCESS'
  | 'INSUFFICIENT_FUNDS'
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'UNKNOWN';

export type TransactionApiErrorType =
  | 'INSUFFICIENT_FUNDS'
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'UNKNOWN';

export interface TransactionApiResponse {
  success: boolean;
  transactionId?: string;
  errorType?: TransactionApiErrorType;
  errorMessage?: string;
}

export interface TransactionsApi {
  sendMoney: (
    amountInCents: number,
    recipientName: string,
  ) => Promise<TransactionApiResponse>;
}

export interface TransactionsApiOptions {
  getForcedOutcome: () => ForcedTransactionOutcome | null;
}

const generateId = (): string => {
  const timestamp = Date.now();
  const random1 = Math.random().toString(36).substring(2, 15);
  const random2 = Math.random().toString(36).substring(2, 15);
  return `TXN-${timestamp}-${random1}${random2}`;
};

const delay = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

const TRANSACTION_OUTCOME_PERCENTAGES = {
  SUCCESS: 60,
  INSUFFICIENT_FUNDS: 10,
  NETWORK_ERROR: 15,
  TIMEOUT: 10,
  UNKNOWN: 5,
};

const getRandomOutcome = (): {
  success: boolean;
  errorType?: TransactionApiErrorType;
} => {
  const random = Math.random() * 100;

  if (random < TRANSACTION_OUTCOME_PERCENTAGES.SUCCESS) {
    return { success: true };
  }

  if (
    random <
    TRANSACTION_OUTCOME_PERCENTAGES.SUCCESS +
      TRANSACTION_OUTCOME_PERCENTAGES.INSUFFICIENT_FUNDS
  ) {
    return {
      success: false,
      errorType: 'INSUFFICIENT_FUNDS',
    };
  }

  if (
    random <
    TRANSACTION_OUTCOME_PERCENTAGES.SUCCESS +
      TRANSACTION_OUTCOME_PERCENTAGES.INSUFFICIENT_FUNDS +
      TRANSACTION_OUTCOME_PERCENTAGES.NETWORK_ERROR
  ) {
    return { success: false, errorType: 'NETWORK_ERROR' };
  }

  if (
    random <
    TRANSACTION_OUTCOME_PERCENTAGES.SUCCESS +
      TRANSACTION_OUTCOME_PERCENTAGES.INSUFFICIENT_FUNDS +
      TRANSACTION_OUTCOME_PERCENTAGES.NETWORK_ERROR +
      TRANSACTION_OUTCOME_PERCENTAGES.TIMEOUT
  ) {
    return { success: false, errorType: 'TIMEOUT' };
  }

  return { success: false, errorType: 'UNKNOWN' };
};

const resolveOutcome = (
  forced: ForcedTransactionOutcome | null,
): {
  success: boolean;
  errorType?: TransactionApiErrorType;
} => {
  if (!forced) {
    return getRandomOutcome();
  }

  return forced === 'SUCCESS'
    ? { success: true }
    : { success: false, errorType: forced };
};

export const createTransactionsApi = ({
  getForcedOutcome,
}: TransactionsApiOptions): TransactionsApi => ({
  sendMoney: async (
    _amountInCents: number,
    _recipientName: string,
  ): Promise<TransactionApiResponse> => {
    await delay(2000);

    const outcome = resolveOutcome(getForcedOutcome());

    if (outcome.success) {
      return {
        success: true,
        transactionId: generateId(),
      };
    }

    const errorMessages: Record<TransactionApiErrorType, string> = {
      INSUFFICIENT_FUNDS:
        'No tienes saldo suficiente para completar esta transacción',
      NETWORK_ERROR: 'Error de conexión. Por favor, intenta nuevamente',
      TIMEOUT: 'La transacción tardó demasiado. Intenta de nuevo',
      UNKNOWN: 'Ocurrió un error inesperado. Por favor, intenta más tarde',
    };

    return {
      success: false,
      errorType: outcome.errorType,
      errorMessage: errorMessages[outcome.errorType!],
    };
  },
});
