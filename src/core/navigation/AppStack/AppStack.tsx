import React from 'react';
import {
  createDrawerNavigator,
  DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import { HomeScreen } from '@contexts/wallet';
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
  Theme,
} from '@shared/presentation';
import { CustomDrawerContent } from '../CustomDrawerContent/CustomDrawerContent';
import { styles } from './AppStack.styles';
import { useLoadWalletData } from '@contexts/wallet';

const Drawer = createDrawerNavigator<RootDrawerParamList>();
const Stack = createStackNavigator<AppStackParamList>();

const MainStack: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        headerStyle: styles.stackHeader,
        headerTitleStyle: styles.stackHeaderTitle,
        headerTintColor: Theme.colors.primary,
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

const CustomDrawerContentWrapper = (
  props: DrawerContentComponentProps,
): React.JSX.Element => <CustomDrawerContent {...props} />;

export const AppStack: React.FC = () => {
  useLoadWalletData();

  return (
    <Drawer.Navigator
      drawerContent={CustomDrawerContentWrapper}
      screenOptions={{
        headerShown: false,
        drawerPosition: 'right',
        drawerStyle: styles.drawer,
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
