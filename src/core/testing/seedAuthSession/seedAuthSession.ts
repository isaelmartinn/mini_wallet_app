import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '@core/di/providers/AuthProvider/AuthProvider';
import { MOCK_USERS } from '@shared/infrastructure';

const AUTH_STORAGE_KEY = 'auth-storage';

export const seedAuthSession = async (): Promise<void> => {
  const [user] = MOCK_USERS;

  await AsyncStorage.setItem(
    AUTH_STORAGE_KEY,
    JSON.stringify({
      state: { user, isAuthenticated: true },
      version: 0,
    }),
  );
  await useAuthStore.persist.rehydrate();
};
