import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthSessionStorage } from './AuthSessionStorage';

describe('AuthSessionStorage', () => {
  let storage: AuthSessionStorage;

  beforeEach(() => {
    jest.restoreAllMocks();
    storage = new AuthSessionStorage();
  });

  it('reads the session from AsyncStorage', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockResolvedValue('{"state":{}}');

    await expect(storage.getItem('auth-storage')).resolves.toBe('{"state":{}}');
    expect(AsyncStorage.getItem).toHaveBeenCalledWith('auth-storage');
  });

  it('writes the session to AsyncStorage', async () => {
    jest.spyOn(AsyncStorage, 'setItem').mockResolvedValue(undefined);

    await storage.setItem('auth-storage', 'value');

    expect(AsyncStorage.setItem).toHaveBeenCalledWith('auth-storage', 'value');
  });

  it('removes the session from AsyncStorage', async () => {
    jest.spyOn(AsyncStorage, 'removeItem').mockResolvedValue(undefined);

    await storage.removeItem('auth-storage');

    expect(AsyncStorage.removeItem).toHaveBeenCalledWith('auth-storage');
  });
});
