import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { LoginScreen } from '@contexts/authentication';
import { AuthStackParamList } from '@shared/presentation';

const Stack = createStackNavigator<AuthStackParamList>();

export const AuthStack: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="Login" component={LoginScreen} />
    </Stack.Navigator>
  );
};
