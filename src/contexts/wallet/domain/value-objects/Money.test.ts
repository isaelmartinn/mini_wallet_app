import { ValidationError } from '@shared/domain/errors';
import { Money } from './Money';

const money = (cents: number): Money => Money.fromCents(cents).getOrThrow();

describe('Money', () => {
  it('creates money from integer cents', () => {
    const result = Money.fromCents(583501);

    expect(result.isOk()).toBe(true);
    expect(result.value?.cents).toBe(583501);
    expect(result.value?.toPesos()).toBe(5835.01);
  });

  it('rejects cents that are not integers', () => {
    const result = Money.fromCents(10.5);

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(ValidationError);
  });

  it('rejects cents that are not finite numbers', () => {
    expect(Money.fromCents(NaN).isFail()).toBe(true);
    expect(Money.fromCents(Infinity).isFail()).toBe(true);
  });

  it('converts pesos to whole cents without floating-point drift', () => {
    expect(Money.fromPesos(0.1 + 0.2).getOrThrow().cents).toBe(30);
    expect(Money.fromPesos(1250.5).getOrThrow().cents).toBe(125050);
  });

  it('rejects pesos that are not finite numbers', () => {
    expect(Money.fromPesos(NaN).isFail()).toBe(true);
    expect(Money.fromPesos(-Infinity).isFail()).toBe(true);
  });

  it('starts at zero', () => {
    expect(Money.zero().cents).toBe(0);
  });

  it('subtracts and returns a new instance without mutating the operands', () => {
    const balance = money(583501);
    const amount = money(10000);

    const result = balance.subtract(amount);

    expect(result.cents).toBe(573501);
    expect(balance.cents).toBe(583501);
    expect(amount.cents).toBe(10000);
  });

  it('compares by value', () => {
    expect(money(100).equals(money(100))).toBe(true);
    expect(money(100).equals(money(200))).toBe(false);
  });
});
