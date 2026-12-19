import { MOCK_USERS } from '@shared/infrastructure';

export interface WalletTransactionDto {
  id: string;
  amountInCents: number;
  date: string;
  description: string;
  type: 'in' | 'out';
  status: 'completed' | 'pending' | 'failed';
  recipient?: string;
}

interface WalletBalanceResponse {
  success: boolean;
  balanceInCents: number;
  error?: string;
}

interface WalletTransactionsResponse {
  success: boolean;
  transactions: WalletTransactionDto[];
  error?: string;
}

const LOAD_ERROR_MESSAGE =
  'Error al cargar los datos de la wallet. Intenta de nuevo.';

const MOCK_TRANSACTIONS: WalletTransactionDto[] = [
  {
    id: '1',
    amountInCents: 125050,
    date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    description: 'Pago recibido de Juan Pérez',
    type: 'in',
    status: 'completed',
    recipient: 'Juan Pérez',
  },
  {
    id: '2',
    amountInCents: 35000,
    date: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    description: 'Transferencia a María González',
    type: 'out',
    status: 'completed',
    recipient: 'María González',
  },
  {
    id: '3',
    amountInCents: 250000,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    description: 'Depósito mensual',
    type: 'in',
    status: 'completed',
  },
  {
    id: '4',
    amountInCents: 8999,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    description: 'Compra en tienda online',
    type: 'out',
    status: 'completed',
    recipient: 'Amazon',
  },
  {
    id: '5',
    amountInCents: 15000,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    description: 'Pago de servicios',
    type: 'out',
    status: 'completed',
    recipient: 'CFE',
  },
  {
    id: '6',
    amountInCents: 50000,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
    description: 'Transferencia recibida',
    type: 'in',
    status: 'completed',
    recipient: 'Carlos Ramírez',
  },
  {
    id: '7',
    amountInCents: 7550,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    description: 'Pago en restaurante',
    type: 'out',
    status: 'completed',
    recipient: 'La Parrilla',
  },
  {
    id: '8',
    amountInCents: 100000,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
    description: 'Reembolso',
    type: 'in',
    status: 'completed',
  },
  {
    id: '9',
    amountInCents: 20000,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    description: 'Transferencia a Ana López',
    type: 'out',
    status: 'pending',
    recipient: 'Ana López',
  },
  {
    id: '10',
    amountInCents: 45000,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8).toISOString(),
    description: 'Pago recibido',
    type: 'in',
    status: 'completed',
    recipient: 'Pedro Sánchez',
  },
];

const BALANCE_API_OUTCOME_PERCENTAGES = {
  SUCCESS: 90,
};

const TRANSACTIONS_API_OUTCOME_PERCENTAGES = {
  SUCCESS: 90,
};

const simulateNetworkDelay = (): Promise<void> => {
  return new Promise(resolve => {
    setTimeout(resolve, 800 + Math.random() * 700);
  });
};

const isSuccessfulRequest = (successPercentage: number): boolean => {
  const random = Math.random() * 100;
  return random < successPercentage;
};

export interface WalletDebitRequest {
  userId: string;
  amountInCents: number;
  transaction: WalletTransactionDto;
}

export interface WalletDebitResponse {
  success: boolean;
  error?: string;
}

export interface WalletApi {
  getBalance: (userId?: string) => Promise<WalletBalanceResponse>;
  getTransactions: (userId?: string) => Promise<WalletTransactionsResponse>;
  recordDebit: (request: WalletDebitRequest) => Promise<WalletDebitResponse>;
}

export interface WalletApiOptions {
  isDebugOutcomeForced: () => boolean;
}

interface WalletLedger {
  balanceInCents: number;
  transactions: WalletTransactionDto[];
}

export const createWalletApi = ({
  isDebugOutcomeForced,
}: WalletApiOptions): WalletApi => {
  const ledgers = new Map<string, WalletLedger>();

  const ledgerFor = (userId?: string): WalletLedger | undefined => {
    const mockUser = MOCK_USERS.find(user => user.id === userId);

    if (!mockUser) {
      return undefined;
    }

    const ledger = ledgers.get(mockUser.id) ?? {
      balanceInCents: mockUser.balanceInCents,
      transactions: MOCK_TRANSACTIONS,
    };
    ledgers.set(mockUser.id, ledger);

    return ledger;
  };

  return {
    getBalance: async (userId?: string): Promise<WalletBalanceResponse> => {
      await simulateNetworkDelay();

      if (
        !isDebugOutcomeForced() &&
        !isSuccessfulRequest(BALANCE_API_OUTCOME_PERCENTAGES.SUCCESS)
      ) {
        return { success: false, balanceInCents: 0, error: LOAD_ERROR_MESSAGE };
      }

      const ledger = ledgerFor(userId);

      if (!ledger) {
        return { success: false, balanceInCents: 0, error: LOAD_ERROR_MESSAGE };
      }

      return { success: true, balanceInCents: ledger.balanceInCents };
    },

    getTransactions: async (
      userId?: string,
    ): Promise<WalletTransactionsResponse> => {
      await simulateNetworkDelay();

      if (
        !isDebugOutcomeForced() &&
        !isSuccessfulRequest(TRANSACTIONS_API_OUTCOME_PERCENTAGES.SUCCESS)
      ) {
        return { success: false, transactions: [], error: LOAD_ERROR_MESSAGE };
      }

      const ledger = ledgerFor(userId);

      if (!ledger) {
        return { success: false, transactions: [], error: LOAD_ERROR_MESSAGE };
      }

      return { success: true, transactions: ledger.transactions };
    },

    recordDebit: async ({
      userId,
      amountInCents,
      transaction,
    }: WalletDebitRequest): Promise<WalletDebitResponse> => {
      const ledger = ledgerFor(userId);

      if (!ledger) {
        return {
          success: false,
          error: 'No se pudo registrar la transferencia',
        };
      }

      if (amountInCents > ledger.balanceInCents) {
        return { success: false, error: 'Saldo insuficiente' };
      }

      ledgers.set(userId, {
        balanceInCents: ledger.balanceInCents - amountInCents,
        transactions: [transaction, ...ledger.transactions],
      });

      return { success: true };
    },
  };
};

export const walletApi: WalletApi = createWalletApi({
  isDebugOutcomeForced: () => false,
});
