export type ForcedTransactionOutcome =
  | 'SUCCESS'
  | 'INSUFFICIENT_FUNDS'
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'UNKNOWN';

let forcedOutcome: ForcedTransactionOutcome | null = null;

export const debugTransactionOutcome = {
  get: (): ForcedTransactionOutcome | null => (__DEV__ ? forcedOutcome : null),
  set: (outcome: ForcedTransactionOutcome | null): void => {
    forcedOutcome = outcome;
  },
};
