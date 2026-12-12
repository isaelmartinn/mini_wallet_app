import React from 'react';
import { render, type RenderAPI } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '@core/navigation';

const TEST_WINDOW_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
};

export const renderWithDI = (): RenderAPI =>
  render(
    <SafeAreaProvider initialMetrics={TEST_WINDOW_METRICS}>
      <RootNavigator />
    </SafeAreaProvider>,
  );
