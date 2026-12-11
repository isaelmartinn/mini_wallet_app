import { renderHook, act } from '@testing-library/react-native';
import { useLogin } from './useLogin';
import { useAuthStore } from '@core/di/providers/AuthProvider/AuthProvider';

jest.mock('@core/di/providers/AuthProvider/AuthProvider');

type StoreState = ReturnType<typeof useAuthStore.getState>;

const mockStoreState = (overrides: Partial<StoreState> = {}) => {
  const state = {
    login: mockLogin,
    isLoading: false,
    error: null,
    clearError: mockClearError,
    ...overrides,
  };
  (useAuthStore as unknown as jest.Mock).mockImplementation(selector =>
    selector(state),
  );
};

const mockLogin = jest.fn();
const mockClearError = jest.fn();

describe('useLogin', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockStoreState();
  });

  it('debe inicializar con valores por defecto', () => {
    const { result } = renderHook(() => useLogin());

    expect(result.current.identifier).toBe('');
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  it('debe actualizar el identifier y limpiar el error al cambiar el texto', () => {
    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleIdentifierChange('test@example.com');
    });

    expect(result.current.identifier).toBe('test@example.com');
    expect(mockClearError).toHaveBeenCalled();
  });

  it('debe llamar a login del store con el identifier', async () => {
    const { result } = renderHook(() => useLogin());

    act(() => {
      result.current.handleIdentifierChange('valid@example.com');
    });

    await act(async () => {
      await result.current.handleLogin();
    });

    expect(mockLogin).toHaveBeenCalledWith({ identifier: 'valid@example.com' });
  });

  it('debe exponer el error del store', () => {
    mockStoreState({ error: 'Error de autenticación' });

    const { result } = renderHook(() => useLogin());

    expect(result.current.error).toBe('Error de autenticación');
  });

  it('debe reflejar el estado de loading del store', () => {
    mockStoreState({ isLoading: true });

    const { result } = renderHook(() => useLogin());

    expect(result.current.isLoading).toBe(true);
  });
});
