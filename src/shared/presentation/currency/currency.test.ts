import { formatCurrency, formatMoney } from './currency';
import { MXN, Money } from '@shared/domain/value-objects';

describe('formatCurrency', () => {
  it('should format positive amounts correctly', () => {
    expect(formatCurrency(1000)).toBe('$1,000.00');
    expect(formatCurrency(1234.56)).toBe('$1,234.56');
    expect(formatCurrency(0.99)).toBe('$0.99');
  });

  it('should format zero correctly', () => {
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('should format negative amounts correctly', () => {
    expect(formatCurrency(-500)).toBe('-$500.00');
    expect(formatCurrency(-1234.56)).toBe('-$1,234.56');
  });

  it('should always show two decimal places', () => {
    expect(formatCurrency(100)).toBe('$100.00');
    expect(formatCurrency(100.5)).toBe('$100.50');
    expect(formatCurrency(100.123)).toBe('$100.12');
  });

  it('should handle large amounts', () => {
    expect(formatCurrency(1000000)).toBe('$1,000,000.00');
    expect(formatCurrency(9999999.99)).toBe('$9,999,999.99');
  });
});

describe('formatMoney', () => {
  it('formats a Money value in MXN with the same output as formatCurrency', () => {
    expect(formatMoney(Money.fromPesos(1234.56, MXN).getOrThrow())).toBe(
      '$1,234.56',
    );
    expect(formatMoney(Money.fromPesos(-500, MXN).getOrThrow())).toBe(
      '-$500.00',
    );
  });
});
