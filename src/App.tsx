import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { RootNavigator } from '@core/navigation';

function App(): React.JSX.Element {
  return (
    <KeyboardProvider>
      <SafeAreaProvider>
        <RootNavigator />
      </SafeAreaProvider>
    </KeyboardProvider>
  );
}

export default App;
