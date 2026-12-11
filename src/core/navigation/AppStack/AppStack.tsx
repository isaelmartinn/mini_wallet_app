import React from 'react';
import {
  createDrawerNavigator,
  DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import { HomeScreen } from '@contexts/wallet/presentation/screens';
import {
  AmountScreen,
  RecipientScreen,
  SummaryScreen,
  ResultScreen,
  TimeoutScreen,
} from '@contexts/transactions';
import {
  AppStackParamList,
  RootDrawerParamList,
} from '@shared/presentation/navigation';
import { CustomDrawerContent } from '@core/navigation/CustomDrawerContent';
import { useLoadWalletData } from '@contexts/wallet';

const Drawer = createDrawerNavigator<RootDrawerParamList>();
const Stack = createStackNavigator<AppStackParamList>();

const MainStack: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen
        name="Amount"
        component={AmountScreen}
        options={{
          headerShown: true,
          title: 'Enviar dinero',
          headerBackTitle: '',
        }}
      />
      <Stack.Screen
        name="Recipient"
        component={RecipientScreen}
        options={{
          headerShown: true,
          title: 'Destinatario',
          headerBackTitle: '',
        }}
      />
      <Stack.Screen
        name="Summary"
        component={SummaryScreen}
        options={{
          headerShown: true,
          title: 'Confirmar',
          headerBackTitle: '',
        }}
      />
      <Stack.Screen
        name="Result"
        component={ResultScreen}
        options={{
          headerShown: true,
          title: 'Resultado',
          headerLeft: () => null,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="Timeout"
        component={TimeoutScreen}
        options={{
          headerShown: false,
          gestureEnabled: false,
        }}
      />
    </Stack.Navigator>
  );
};

const CustomDrawerContentWrapper: React.FC<
  DrawerContentComponentProps
> = props => <CustomDrawerContent {...props} />;

export const AppStack: React.FC = () => {
  useLoadWalletData();

  return (
    <Drawer.Navigator
      drawerContent={CustomDrawerContentWrapper}
      screenOptions={{
        headerShown: false,
        drawerPosition: 'right',
      }}>
      <Drawer.Screen
        name="MainStack"
        component={MainStack}
        options={{
          drawerItemStyle: { display: 'none' },
        }}
      />
    </Drawer.Navigator>
  );
};
