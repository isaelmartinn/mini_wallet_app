import { InMemoryWalletGateway } from './InMemoryWalletGateway';
import { MXN, Money } from '@shared/domain';
import { type WalletDebit } from '@contexts/transactions/domain/repositories/IWalletGateway/IWalletGateway';

const debit = (id: string): WalletDebit => ({
  id,
  amount: Money.fromCents(10000, MXN).getOrThrow(),
  date: '2026-01-01T00:00:00.000Z',
  description: 'Transferencia a Juan Pérez',
  recipientName: 'Juan Pérez',
});

describe('InMemoryWalletGateway', () => {
  it('returns the configured balance', () => {
    const balance = Money.fromCents(50000, MXN).getOrThrow();

    const result = new InMemoryWalletGateway(balance).getBalance();

    expect(result.isOk()).toBe(true);
    expect(result.value).toBe(balance);
  });

  it('records each debit in order and succeeds', async () => {
    const gateway = new InMemoryWalletGateway(Money.zero(MXN));

    const first = await gateway.recordDebit(debit('TXN-1'));
    await gateway.recordDebit(debit('TXN-2'));

    expect(first.isOk()).toBe(true);
    expect(gateway.debits.map(d => d.id)).toEqual(['TXN-1', 'TXN-2']);
  });
});
