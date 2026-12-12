export type TransactionOutcome =
  | 'success'
  | 'insufficientFunds'
  | 'networkError'
  | 'timeout'
  | 'unknown';

const TRANSACTION_RANDOM_BY_OUTCOME: Record<TransactionOutcome, number> = {
  success: 0.3,
  insufficientFunds: 0.65,
  networkError: 0.8,
  timeout: 0.9,
  unknown: 0.97,
};

const WALLET_FAILURE_RANDOM = 0.95;

export const forceTransactionOutcome = (
  outcome: TransactionOutcome,
): jest.SpyInstance =>
  jest
    .spyOn(Math, 'random')
    .mockReturnValue(TRANSACTION_RANDOM_BY_OUTCOME[outcome]);

export const forceWalletFailure = (): jest.SpyInstance =>
  jest.spyOn(Math, 'random').mockReturnValue(WALLET_FAILURE_RANDOM);
