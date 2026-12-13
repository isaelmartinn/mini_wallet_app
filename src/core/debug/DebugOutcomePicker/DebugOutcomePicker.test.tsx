import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { forcedOutcomeControl } from '@core/di/providers/TransactionsProvider/TransactionsProvider';
import { DebugOutcomePicker } from './DebugOutcomePicker';

describe('DebugOutcomePicker', () => {
  afterEach(() => {
    forcedOutcomeControl.set(null);
  });

  it('renders one option for each forced outcome', () => {
    const { getByTestId } = render(<DebugOutcomePicker />);

    [
      'SUCCESS',
      'INSUFFICIENT_FUNDS',
      'NETWORK_ERROR',
      'TIMEOUT',
      'UNKNOWN',
    ].forEach(outcome => {
      expect(getByTestId(`debug-outcome-${outcome}`)).toBeTruthy();
    });
  });

  it('forces the pressed outcome and shows it as the current result', () => {
    const { getByTestId, getByText } = render(<DebugOutcomePicker />);

    fireEvent.press(getByTestId('debug-outcome-NETWORK_ERROR'));

    expect(forcedOutcomeControl.get()).toBe('NETWORK_ERROR');
    expect(getByText('Resultado forzado: NETWORK_ERROR')).toBeTruthy();
  });

  it('shows random when no outcome is forced', () => {
    const { getByText } = render(<DebugOutcomePicker />);

    expect(getByText('Resultado forzado: aleatorio')).toBeTruthy();
  });
});
