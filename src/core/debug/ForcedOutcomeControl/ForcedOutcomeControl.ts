import type { ForcedTransactionOutcome } from '@contexts/transactions/infrastructure/api/transactionsApi/transactionsApi';

export interface ForcedOutcomeControl {
  get: () => ForcedTransactionOutcome | null;
  set: (outcome: ForcedTransactionOutcome | null) => void;
}

export interface ForcedOutcomeControlOptions {
  enabled: boolean;
}

export const createForcedOutcomeControl = ({
  enabled,
}: ForcedOutcomeControlOptions): ForcedOutcomeControl => {
  let forced: ForcedTransactionOutcome | null = null;

  return {
    get: () => (enabled ? forced : null),
    set: outcome => {
      forced = outcome;
    },
  };
};
