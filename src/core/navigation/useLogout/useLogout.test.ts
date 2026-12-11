import { renderHook, act } from '@testing-library/react-native';
import { useLogout } from './useLogout';
import { useAuthStore } from '@core/di/providers/AuthProvider/AuthProvider';
import { useWalletReset } from '@contexts/wallet';
import { useTransactionFlowReset } from '@contexts/transactions';

jest.mock('@core/di/providers/AuthProvider/AuthProvider', () => ({
  useAuthStore: jest.fn(),
}));
jest.mock('@contexts/wallet', () => ({
  useWalletReset: jest.fn(),
}));
jest.mock('@contexts/transactions', () => ({
  useTransactionFlowReset: jest.fn(),
}));

describe('useLogout', () => {
  const mockAuthLogout = jest.fn();
  const mockWalletReset = jest.fn();
  const mockTransactionReset = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuthStore as unknown as jest.Mock).mockImplementation(selector =>
      selector({ logout: mockAuthLogout }),
    );
    (useWalletReset as jest.Mock).mockReturnValue(mockWalletReset);
    (useTransactionFlowReset as jest.Mock).mockReturnValue(
      mockTransactionReset,
    );
  });

  it('debe retornar la función logout', () => {
    const { result } = renderHook(() => useLogout());

    expect(result.current.logout).toBeDefined();
    expect(typeof result.current.logout).toBe('function');
  });

  it('debe llamar a todos los resets en el orden correcto al hacer logout', () => {
    const { result } = renderHook(() => useLogout());

    act(() => {
      result.current.logout();
    });

    expect(mockWalletReset).toHaveBeenCalledTimes(1);
    expect(mockTransactionReset).toHaveBeenCalledTimes(1);
    expect(mockAuthLogout).toHaveBeenCalledTimes(1);

    const walletResetOrder = mockWalletReset.mock.invocationCallOrder[0];
    const transactionResetOrder =
      mockTransactionReset.mock.invocationCallOrder[0];
    const authLogoutOrder = mockAuthLogout.mock.invocationCallOrder[0];

    expect(walletResetOrder).toBeLessThan(authLogoutOrder);
    expect(transactionResetOrder).toBeLessThan(authLogoutOrder);
  });

  it('debe mantener la misma referencia de logout entre renders', () => {
    const { result, rerender } = renderHook(() => useLogout());

    const firstLogout = result.current.logout;

    rerender({});

    const secondLogout = result.current.logout;

    expect(firstLogout).toBe(secondLogout);
  });

  it('debe llamar a logout múltiples veces sin errores', () => {
    const { result } = renderHook(() => useLogout());

    act(() => {
      result.current.logout();
      result.current.logout();
      result.current.logout();
    });

    expect(mockWalletReset).toHaveBeenCalledTimes(3);
    expect(mockTransactionReset).toHaveBeenCalledTimes(3);
    expect(mockAuthLogout).toHaveBeenCalledTimes(3);
  });
});
