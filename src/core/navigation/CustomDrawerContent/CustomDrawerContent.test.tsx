import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import type { DrawerContentComponentProps } from '@react-navigation/drawer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CustomDrawerContent } from './CustomDrawerContent';
import { useAuthSession } from '@contexts/authentication';
import { useLogout } from '../useLogout/useLogout';

jest.mock('@contexts/authentication', () => ({
  useAuthSession: jest.fn(),
}));

jest.mock('../useLogout/useLogout', () => ({
  useLogout: jest.fn(),
}));

const mockUseAuthSession = useAuthSession as jest.MockedFunction<
  typeof useAuthSession
>;
const TEST_WINDOW_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const renderDrawer = (
  props: DrawerContentComponentProps,
): ReturnType<typeof render> =>
  render(
    <SafeAreaProvider initialMetrics={TEST_WINDOW_METRICS}>
      <CustomDrawerContent {...props} />
    </SafeAreaProvider>,
  );

const mockUseLogout = useLogout as jest.MockedFunction<typeof useLogout>;

describe('CustomDrawerContent', () => {
  const mockLogout = jest.fn();
  const props = {} as DrawerContentComponentProps;

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseLogout.mockReturnValue({ logout: mockLogout });
    mockUseAuthSession.mockReturnValue({
      user: {
        name: 'Juan Pérez',
        email: 'juan@example.com',
        phone: '+525512345678',
      },
    } as ReturnType<typeof useAuthSession>);
  });

  it('renders the user name, email and phone', () => {
    const { getByText } = renderDrawer(props);

    expect(getByText('Juan Pérez')).toBeTruthy();
    expect(getByText('juan@example.com')).toBeTruthy();
    expect(getByText('+525512345678')).toBeTruthy();
  });

  it('renders the fallback name when there is no user', () => {
    mockUseAuthSession.mockReturnValue({
      user: null,
    } as unknown as ReturnType<typeof useAuthSession>);

    const { getByText } = renderDrawer(props);

    expect(getByText('Usuario')).toBeTruthy();
  });

  it('calls logout when the logout button is pressed', () => {
    const { getByText } = renderDrawer(props);

    fireEvent.press(getByText('Cerrar Sesión'));

    expect(mockLogout).toHaveBeenCalledTimes(1);
  });
});
