export type TransactionType = 'in' | 'out';

export type TransactionStatus = 'completed' | 'pending' | 'failed';

export class Transaction {
  constructor(
    readonly id: string,
    readonly amount: number,
    readonly date: string,
    readonly description: string,
    readonly type: TransactionType,
    readonly status: TransactionStatus,
    readonly recipient?: string,
  ) {}
}
