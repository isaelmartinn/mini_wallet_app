import React, { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform } from 'react-native';
import { Mail, Wallet } from 'lucide-react-native';
import { Input, Button } from '@shared/presentation';
import { Theme } from '@shared/presentation';
import { useLogin } from '@contexts/authentication/presentation/hooks/useLogin/useLogin';
import { DebugOutcomePicker } from '@core/debug/DebugOutcomePicker/DebugOutcomePicker';
import { styles } from './LoginScreen.styles';

export const LoginScreen: React.FC = () => {
  const { identifier, handleIdentifierChange, handleLogin, isLoading, error } =
    useLogin();
  const [isDebugVisible, setDebugVisible] = useState(false);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.logoTile}>
            <Wallet size={24} color={Theme.colors.onPrimary} />
          </View>
          <Text
            testID="login-title"
            style={styles.title}
            onLongPress={__DEV__ ? () => setDebugVisible(true) : undefined}>
            Bienvenido
          </Text>
          <Text style={styles.subtitle}>
            Ingresa tu email o teléfono para continuar
          </Text>
        </View>

        <View style={styles.form}>
          <Input
            testID="login-identifier"
            label="Email o Teléfono"
            placeholder="ejemplo@email.com o +523314530322"
            value={identifier}
            onChangeText={handleIdentifierChange}
            error={error || undefined}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            leftIcon={<Mail size={20} color={Theme.colors.onSurfaceVariant} />}
            editable={!isLoading}
          />

          <Button
            testID="login-button"
            title="Iniciar Sesión"
            onPress={handleLogin}
            loading={isLoading}
            fullWidth
          />
        </View>

        {__DEV__ && isDebugVisible ? <DebugOutcomePicker /> : null}
      </View>
    </KeyboardAvoidingView>
  );
};
