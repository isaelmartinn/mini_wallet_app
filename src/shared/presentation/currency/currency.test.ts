import { formatMoney } from './currency';
import { MXN, Money } from '@shared/domain';

const money = (cents: number): Money =>
  Money.fromCents(cents, MXN).getOrThrow();

describe('formatMoney', () => {
  it('should format positive amounts correctly', () => {
    expect(formatMoney(money(100000))).toBe('$1,000.00');
    expect(formatMoney(money(123456))).toBe('$1,234.56');
    expect(formatMoney(money(99))).toBe('$0.99');
  });

  it('should format zero correctly', () => {
    expect(formatMoney(money(0))).toBe('$0.00');
  });

  it('should format negative amounts correctly', () => {
    expect(formatMoney(money(-50000))).toBe('-$500.00');
    expect(formatMoney(money(-123456))).toBe('-$1,234.56');
  });

  it('should always show two decimal places', () => {
    expect(formatMoney(money(10000))).toBe('$100.00');
    expect(formatMoney(money(10050))).toBe('$100.50');
  });

  it('should handle large amounts', () => {
    expect(formatMoney(money(100000000))).toBe('$1,000,000.00');
    expect(formatMoney(money(999999999))).toBe('$9,999,999.99');
  });
});
