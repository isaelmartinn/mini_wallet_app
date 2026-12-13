import { debugTransactionOutcome } from '@shared/infrastructure/debugOutcome/debugOutcome';
import { transactionsApi } from './transactionsApi';

const sendMoney = (): ReturnType<typeof transactionsApi.sendMoney> =>
  transactionsApi.sendMoney(100, 'Juan Pérez');

const sendAndWait = async () => {
  const promise = sendMoney();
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
    const promise = sendMoney().then(response => {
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

    const response = await sendAndWait();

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

      const response = await sendAndWait();

      expect(response).toEqual({ success: false, errorType, errorMessage });
    },
  );
});

describe('transactionsApi.sendMoney with a debug forced outcome', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Math, 'random').mockReturnValue(0.3);
  });

  afterEach(() => {
    debugTransactionOutcome.set(null);
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('returns the forced failure instead of the random outcome', async () => {
    debugTransactionOutcome.set('TIMEOUT');

    const response = await sendAndWait();

    expect(response).toEqual({
      success: false,
      errorType: 'TIMEOUT',
      errorMessage: 'La transacción tardó demasiado. Intenta de nuevo',
    });
  });

  it('returns a transaction id when the forced outcome is a success', async () => {
    debugTransactionOutcome.set('SUCCESS');
    jest.spyOn(Math, 'random').mockReturnValue(0.97);

    const response = await sendAndWait();

    expect(response).toEqual({
      success: true,
      transactionId: expect.stringMatching(/^TXN-\d+-[a-z0-9]+$/),
    });
  });

  it('ignores the forced outcome when the app is not in development', async () => {
    jest.replaceProperty(
      global as unknown as { __DEV__: boolean },
      '__DEV__',
      false,
    );
    debugTransactionOutcome.set('NETWORK_ERROR');

    const response = await sendAndWait();

    expect(response).toEqual({
      success: true,
      transactionId: expect.any(String),
    });
  });
});
