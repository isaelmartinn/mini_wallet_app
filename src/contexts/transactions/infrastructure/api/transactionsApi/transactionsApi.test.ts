import {
  createTransactionsApi,
  type ForcedTransactionOutcome,
  type TransactionApiResponse,
  type TransactionsApi,
} from './transactionsApi';

const createApi = (
  forced: ForcedTransactionOutcome | null = null,
): TransactionsApi => createTransactionsApi({ getForcedOutcome: () => forced });

const sendAndWait = async (
  api: TransactionsApi,
): Promise<TransactionApiResponse> => {
  const promise = api.sendMoney(10000, 'Juan Pérez');
  await jest.advanceTimersByTimeAsync(2000);
  return promise;
};

describe('transactionsApi.sendMoney', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('answers after 2 seconds', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.3);
    let answered = false;
    const promise = createApi()
      .sendMoney(10000, 'Juan Pérez')
      .then(response => {
        answered = true;
        return response;
      });

    await jest.advanceTimersByTimeAsync(1999);
    expect(answered).toBe(false);

    await jest.advanceTimersByTimeAsync(1);
    await promise;
    expect(answered).toBe(true);
  });

  it('returns a transaction id when the outcome is a success', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.3);

    const response = await sendAndWait(createApi());

    expect(response).toEqual({
      success: true,
      transactionId: expect.stringMatching(/^TXN-\d+-[a-z0-9]+$/),
    });
  });

  it.each([
    [
      'insufficient funds',
      0.65,
      'INSUFFICIENT_FUNDS',
      'No tienes saldo suficiente para completar esta transacción',
    ],
    [
      'network error',
      0.8,
      'NETWORK_ERROR',
      'Error de conexión. Por favor, intenta nuevamente',
    ],
    [
      'timeout',
      0.9,
      'TIMEOUT',
      'La transacción tardó demasiado. Intenta de nuevo',
    ],
    [
      'unknown error',
      0.97,
      'UNKNOWN',
      'Ocurrió un error inesperado. Por favor, intenta más tarde',
    ],
  ])(
    'returns a failure with the message for a %s',
    async (_name, random, errorType, errorMessage) => {
      jest.spyOn(Math, 'random').mockReturnValue(random);

      const response = await sendAndWait(createApi());

      expect(response).toEqual({ success: false, errorType, errorMessage });
    },
  );
});

describe('transactionsApi.sendMoney with a forced outcome', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Math, 'random').mockReturnValue(0.3);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('returns the forced failure instead of the random outcome', async () => {
    const response = await sendAndWait(createApi('TIMEOUT'));

    expect(response).toEqual({
      success: false,
      errorType: 'TIMEOUT',
      errorMessage: 'La transacción tardó demasiado. Intenta de nuevo',
    });
  });

  it('returns a transaction id when the forced outcome is a success', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.97);

    const response = await sendAndWait(createApi('SUCCESS'));

    expect(response).toEqual({
      success: true,
      transactionId: expect.stringMatching(/^TXN-\d+-[a-z0-9]+$/),
    });
  });
});
