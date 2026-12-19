import type { Money } from '@shared/domain';

export type TransactionType = 'in' | 'out';

export type TransactionStatus = 'completed' | 'pending' | 'failed';

export class Transaction {
  constructor(
    readonly id: string,
    readonly amount: Money,
    readonly date: string,
    readonly description: string,
    readonly type: TransactionType,
    readonly status: TransactionStatus,
    readonly recipient?: string,
  ) {}
}
