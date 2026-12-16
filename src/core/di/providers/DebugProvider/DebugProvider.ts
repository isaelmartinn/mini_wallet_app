import { createForcedOutcomeControl } from '@core/debug/ForcedOutcomeControl/ForcedOutcomeControl';

export const forcedOutcomeControl = createForcedOutcomeControl({
  enabled: __DEV__,
});
