import { Amount } from './Amount';

describe('Amount', () => {
  it('stores the amount as integer cents', () => {
    expect(Amount.fromPesos(10.5).getOrThrow().cents).toBe(1050);
  });

  it('rounds to the nearest cent', () => {
    expect(Amount.fromPesos(0.1 + 0.2).getOrThrow().cents).toBe(30);
  });

  it('fails when the value is not finite', () => {
    expect(Amount.fromPesos(NaN).isFail()).toBe(true);
    expect(Amount.fromPesos(Infinity).isFail()).toBe(true);
  });

  it('converts back to pesos', () => {
    expect(Amount.fromPesos(1234.5).getOrThrow().toPesos()).toBe(1234.5);
  });

  it('is positive only above zero', () => {
    expect(Amount.zero().isPositive()).toBe(false);
    expect(Amount.fromPesos(-5).getOrThrow().isPositive()).toBe(false);
    expect(Amount.fromPesos(0.01).getOrThrow().isPositive()).toBe(true);
  });

  it('exceeds only when strictly greater than the other amount', () => {
    const balance = Amount.fromPesos(500).getOrThrow();

    expect(Amount.fromPesos(600).getOrThrow().exceeds(balance)).toBe(true);
    expect(Amount.fromPesos(500).getOrThrow().exceeds(balance)).toBe(false);
  });

  it('compares by value', () => {
    expect(
      Amount.fromPesos(100)
        .getOrThrow()
        .equals(Amount.fromPesos(100).getOrThrow()),
    ).toBe(true);
  });
});
