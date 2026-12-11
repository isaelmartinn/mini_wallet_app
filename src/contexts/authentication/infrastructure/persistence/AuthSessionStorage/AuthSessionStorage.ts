import AsyncStorage from '@react-native-async-storage/async-storage';

export class AuthSessionStorage {
  getItem(name: string): Promise<string | null> {
    return AsyncStorage.getItem(name);
  }

  setItem(name: string, value: string): Promise<void> {
    return AsyncStorage.setItem(name, value);
  }

  removeItem(name: string): Promise<void> {
    return AsyncStorage.removeItem(name);
  }
}
