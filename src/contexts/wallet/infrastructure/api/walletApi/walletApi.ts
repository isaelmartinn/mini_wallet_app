import { MOCK_USERS } from '@shared/infrastructure';

export interface WalletTransactionDto {
  id: string;
  amount: number;
  date: string;
  description: string;
  type: 'in' | 'out';
  status: 'completed' | 'pending' | 'failed';
  recipient?: string;
}

interface WalletDataResponse {
  success: boolean;
  balanceInCents: number;
  transactions: WalletTransactionDto[];
  error?: string;
}

const MOCK_TRANSACTIONS: WalletTransactionDto[] = [
  {
    id: '1',
    amount: 1250.5,
    date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    description: 'Pago recibido de Juan Pérez',
    type: 'in',
    status: 'completed',
    recipient: 'Juan Pérez',
  },
  {
    id: '2',
    amount: 350.0,
    date: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    description: 'Transferencia a María González',
    type: 'out',
    status: 'completed',
    recipient: 'María González',
  },
  {
    id: '3',
    amount: 2500.0,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    description: 'Depósito mensual',
    type: 'in',
    status: 'completed',
  },
  {
    id: '4',
    amount: 89.99,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    description: 'Compra en tienda online',
    type: 'out',
    status: 'completed',
    recipient: 'Amazon',
  },
  {
    id: '5',
    amount: 150.0,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    description: 'Pago de servicios',
    type: 'out',
    status: 'completed',
    recipient: 'CFE',
  },
  {
    id: '6',
    amount: 500.0,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
    description: 'Transferencia recibida',
    type: 'in',
    status: 'completed',
    recipient: 'Carlos Ramírez',
  },
  {
    id: '7',
    amount: 75.5,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    description: 'Pago en restaurante',
    type: 'out',
    status: 'completed',
    recipient: 'La Parrilla',
  },
  {
    id: '8',
    amount: 1000.0,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
    description: 'Reembolso',
    type: 'in',
    status: 'completed',
  },
  {
    id: '9',
    amount: 200.0,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    description: 'Transferencia a Ana López',
    type: 'out',
    status: 'pending',
    recipient: 'Ana López',
  },
  {
    id: '10',
    amount: 450.0,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8).toISOString(),
    description: 'Pago recibido',
    type: 'in',
    status: 'completed',
    recipient: 'Pedro Sánchez',
  },
];

const WALLET_API_OUTCOME_PERCENTAGES = {
  SUCCESS: 90,
};

const simulateNetworkDelay = (): Promise<void> => {
  return new Promise(resolve => {
    setTimeout(resolve, 800 + Math.random() * 700);
  });
};

const isSuccessfulRequest = (): boolean => {
  const random = Math.random() * 100;
  return random < WALLET_API_OUTCOME_PERCENTAGES.SUCCESS;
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
  getWalletData: (userId?: string) => Promise<WalletDataResponse>;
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
    getWalletData: async (userId?: string): Promise<WalletDataResponse> => {
      await simulateNetworkDelay();

      if (!isDebugOutcomeForced() && !isSuccessfulRequest()) {
        return {
          success: false,
          balanceInCents: 0,
          transactions: [],
          error: 'Error al cargar los datos de la wallet. Intenta de nuevo.',
        };
      }

      const ledger = ledgerFor(userId);

      if (!ledger) {
        return {
          success: false,
          balanceInCents: 0,
          transactions: [],
          error: 'Error al cargar los datos de la wallet. Intenta de nuevo.',
        };
      }

      return {
        success: true,
        balanceInCents: ledger.balanceInCents,
        transactions: ledger.transactions,
      };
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
