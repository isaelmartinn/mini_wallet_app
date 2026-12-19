import { ValidationError } from '@shared/domain/errors/ValidationError/ValidationError';
import { Money, MXN, type Currency } from './Money';

const money = (cents: number): Money =>
  Money.fromCents(cents, MXN).getOrThrow();

describe('Money', () => {
  it('creates money from integer cents and currency', () => {
    const result = Money.fromCents(583501, MXN);

    expect(result.isOk()).toBe(true);
    expect(result.value?.cents).toBe(583501);
    expect(result.value?.currency).toBe(MXN);
    expect(result.value?.toPesos()).toBe(5835.01);
  });

  it('rejects cents that are not integers', () => {
    const result = Money.fromCents(10.5, MXN);

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(ValidationError);
  });

  it('rejects cents beyond the safe integer range', () => {
    expect(Money.fromCents(Number.MAX_SAFE_INTEGER + 1, MXN).isFail()).toBe(
      true,
    );
    expect(Money.fromDecimalString('9007199254740993', MXN).isFail()).toBe(
      true,
    );
  });

  it('rejects cents that are not finite numbers', () => {
    expect(Money.fromCents(NaN, MXN).isFail()).toBe(true);
    expect(Money.fromCents(Infinity, MXN).isFail()).toBe(true);
  });

  it('rejects currencies other than MXN', () => {
    const result = Money.fromCents(100, 'USD' as unknown as Currency);

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(ValidationError);
  });

  it.each([
    ['1250.5', 125050],
    ['5835.01', 583501],
    ['0.30', 30],
    ['0.1', 10],
    ['1', 100],
    ['1.', 100],
    ['.5', 50],
    ['0', 0],
  ])('parses the decimal text "%s" into %i cents', (text, cents) => {
    expect(Money.fromDecimalString(text, MXN).getOrThrow().cents).toBe(cents);
  });

  it.each(['', '.', 'abc', '-5', '1,000', '1.234', '1.2.3', ' '])(
    'rejects the decimal text "%s"',
    text => {
      const result = Money.fromDecimalString(text, MXN);

      expect(result.isFail()).toBe(true);
      expect(result.error).toBeInstanceOf(ValidationError);
    },
  );

  it('rejects decimal text in a currency other than MXN', () => {
    const result = Money.fromDecimalString('10', 'USD' as unknown as Currency);

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(ValidationError);
  });

  it('reports whether the amount is positive', () => {
    expect(money(100).isPositive()).toBe(true);
    expect(money(0).isPositive()).toBe(false);
    expect(money(-5).isPositive()).toBe(false);
  });

  it('adds money in the same currency without mutating the operands', () => {
    const balance = money(583501);
    const fee = money(500);

    const result = balance.add(fee);

    expect(result.getOrThrow().cents).toBe(584001);
    expect(balance.cents).toBe(583501);
    expect(fee.cents).toBe(500);
  });

  it('fails to add money in a different currency', () => {
    const usd = { cents: 100, currency: 'USD' } as unknown as Money;

    const result = money(500).add(usd);

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(ValidationError);
  });

  it('reports whether the amount exceeds another amount in the same currency', () => {
    expect(money(600).exceeds(money(500)).getOrThrow()).toBe(true);
    expect(money(500).exceeds(money(500)).getOrThrow()).toBe(false);
    expect(money(400).exceeds(money(500)).getOrThrow()).toBe(false);
  });

  it('fails to compare money in a different currency', () => {
    const usd = { cents: 100, currency: 'USD' } as unknown as Money;

    const result = money(500).exceeds(usd);

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(ValidationError);
  });

  it('starts at zero in the given currency', () => {
    expect(Money.zero(MXN).cents).toBe(0);
    expect(Money.zero(MXN).currency).toBe(MXN);
  });

  it('subtracts and returns a new instance without mutating the operands', () => {
    const balance = money(583501);
    const amount = money(10000);

    const result = balance.subtract(amount);

    expect(result.getOrThrow().cents).toBe(573501);
    expect(balance.cents).toBe(583501);
    expect(amount.cents).toBe(10000);
  });

  it('fails to subtract money in a different currency', () => {
    const usd = { cents: 100, currency: 'USD' } as unknown as Money;

    const result = money(500).subtract(usd);

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(ValidationError);
  });

  it('compares by value and currency', () => {
    expect(money(100).equals(money(100))).toBe(true);
    expect(money(100).equals(money(200))).toBe(false);
  });
});
