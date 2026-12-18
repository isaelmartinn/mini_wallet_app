import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { Theme } from '@shared/presentation';
import { styles } from './LoadingState.styles';

export const LoadingState: React.FC = () => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Theme.colors.primary} />
      <Text style={styles.text}>Cargando contactos...</Text>
    </View>
  );
};
