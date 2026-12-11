import { create } from 'zustand';
import type { Result } from '@shared/domain/result';
import { MXN, Money } from '@shared/domain/value-objects';
import {
  TransactionDraft,
  type Recipient,
} from '@contexts/transactions/domain';
import type {
  ProcessTransactionUseCase,
  SetAmountUseCase,
  SetRecipientUseCase,
} from '@contexts/transactions/application';
import { toTransactionResult } from '@contexts/transactions/presentation/messages';
import type { TransactionResult } from '@contexts/transactions/presentation/types';
import { di } from '@core/di/container';

export interface TransactionFlowState {
  draft: TransactionDraft;
  isProcessing: boolean;
  result: TransactionResult | null;

  setAmount: (pesos: number) => Result<Money>;
  setRecipient: (name: string, accountOrPhone: string) => Result<Recipient>;
  processTransaction: () => Promise<TransactionResult>;
  reset: () => void;
}

export interface TransactionFlowDependencies {
  setAmountUseCase: SetAmountUseCase;
  setRecipientUseCase: SetRecipientUseCase;
  processTransactionUseCase: ProcessTransactionUseCase;
}

const initialDraft = new TransactionDraft(Money.zero(MXN), null);

export const createTransactionFlowStore = ({
  setAmountUseCase,
  setRecipientUseCase,
  processTransactionUseCase,
}: TransactionFlowDependencies) =>
  create<TransactionFlowState>((set, get) => ({
    draft: initialDraft,
    isProcessing: false,
    result: null,

    setAmount: pesos => {
      const result = setAmountUseCase.execute(pesos);

      result.onSuccess(amount =>
        set(state => ({ draft: state.draft.withAmount(amount) })),
      );

      return result;
    },

    setRecipient: (name, accountOrPhone) => {
      const result = setRecipientUseCase.execute(name, accountOrPhone);

      result.onSuccess(recipient =>
        set(state => ({ draft: state.draft.withRecipient(recipient) })),
      );

      return result;
    },

    processTransaction: async () => {
      set({ isProcessing: true, result: null });

      const outcome = toTransactionResult(
        await processTransactionUseCase.execute(get().draft),
      );

      set({ result: outcome, isProcessing: false });
      return outcome;
    },

    reset: () => {
      set({ draft: initialDraft, isProcessing: false, result: null });
    },
  }));

export const useTransactionFlowStore = createTransactionFlowStore(
  di.transactions,
);
