import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuthSession } from '@contexts/authentication';
import { AuthStack } from '@core/navigation/AuthStack';
import { AppStack } from '@core/navigation/AppStack';

export const RootNavigator: React.FC = () => {
  const { isAuthenticated } = useAuthSession();

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
};
