import { create } from 'zustand';
import type { Result } from '@shared/domain';
import { MXN, Money } from '@shared/domain';
import { TransactionDraft } from '@contexts/transactions/domain/entities/TransactionDraft/TransactionDraft';
import { type Recipient } from '@contexts/transactions/domain/value-objects/Recipient/Recipient';
import type { ProcessTransactionUseCase } from '@contexts/transactions/application/use-cases/ProcessTransactionUseCase/ProcessTransactionUseCase';
import type { SetAmountUseCase } from '@contexts/transactions/application/use-cases/SetAmountUseCase/SetAmountUseCase';
import type { SetRecipientUseCase } from '@contexts/transactions/application/use-cases/SetRecipientUseCase/SetRecipientUseCase';
import { toTransactionResult } from '@contexts/transactions/presentation/messages/transactionMessages/transactionMessages';
import type { TransactionResult } from '@contexts/transactions/presentation/types';

export interface TransactionFlowState {
  draft: TransactionDraft;
  isProcessing: boolean;
  result: TransactionResult | null;

  setAmount: (amountText: string) => Result<Money>;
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

    setAmount: amountText => {
      const result = setAmountUseCase.execute(amountText);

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
