import { createForcedOutcomeControl } from './ForcedOutcomeControl';

describe('createForcedOutcomeControl', () => {
  it('has no forced outcome by default', () => {
    const control = createForcedOutcomeControl({ enabled: true });

    expect(control.get()).toBeNull();
  });

  it('returns the outcome that was set', () => {
    const control = createForcedOutcomeControl({ enabled: true });

    control.set('NETWORK_ERROR');

    expect(control.get()).toBe('NETWORK_ERROR');
  });

  it('clears the forced outcome when set to null', () => {
    const control = createForcedOutcomeControl({ enabled: true });
    control.set('TIMEOUT');

    control.set(null);

    expect(control.get()).toBeNull();
  });

  it('keeps controls independent of each other', () => {
    const first = createForcedOutcomeControl({ enabled: true });
    const second = createForcedOutcomeControl({ enabled: true });

    first.set('UNKNOWN');

    expect(second.get()).toBeNull();
  });

  it('never returns a forced outcome when disabled', () => {
    const control = createForcedOutcomeControl({ enabled: false });

    control.set('INSUFFICIENT_FUNDS');

    expect(control.get()).toBeNull();
  });
});
