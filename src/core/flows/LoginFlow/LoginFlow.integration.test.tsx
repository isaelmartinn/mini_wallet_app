import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithDI } from '@core/testing/renderWithDI/renderWithDI';
import { resetAppState } from '@core/testing/resetAppState/resetAppState';
import { advanceTimers } from '@core/testing/advanceTimers/advanceTimers';
import { forceTransactionOutcome } from '@core/testing/forceRandomOutcome/forceRandomOutcome';

const LOGIN_DELAY_MS = 1500;
const WALLET_DELAY_MS = 1500;
const DRAWER_ANIMATION_MS = 1000;
const IDENTIFIER_PLACEHOLDER = 'ejemplo@email.com o +523314530322';

const submitIdentifier = (identifier: string): void => {
  fireEvent.changeText(
    screen.getByPlaceholderText(IDENTIFIER_PLACEHOLDER),
    identifier,
  );
  fireEvent.press(screen.getByText('Iniciar Sesión'));
};

const loginAs = async (identifier: string): Promise<void> => {
  submitIdentifier(identifier);
  await advanceTimers(LOGIN_DELAY_MS);
  await advanceTimers(WALLET_DELAY_MS);
};

describe('Login flow', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    await resetAppState();
    forceTransactionOutcome('success');
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('opens Home with the user name and balance after a valid email login', async () => {
    renderWithDI();

    await loginAs('juan@example.com');

    expect(await screen.findByText('Hola, Juan Pérez')).toBeTruthy();
    expect(screen.getByText('$5,835.01')).toBeTruthy();
    expect(screen.getByText('Enviar dinero')).toBeTruthy();
    expect(screen.queryByText('Bienvenido')).toBeNull();
  });

  it('opens Home with the user name and balance after a valid phone login', async () => {
    renderWithDI();

    await loginAs('+525512345678');

    expect(await screen.findByText('Hola, Juan Pérez')).toBeTruthy();
    expect(screen.getByText('$5,835.01')).toBeTruthy();
  });

  it('shows the credentials message and stays on Login for an email that is not a test user', async () => {
    renderWithDI();

    await loginAs('nuevo@example.com');

    expect(await screen.findByText('Credenciales inválidas')).toBeTruthy();
    expect(screen.getByText('Bienvenido')).toBeTruthy();
    expect(screen.queryByText('Enviar dinero')).toBeNull();
  });

  it('shows a message and stays on Login for an invalid email', async () => {
    renderWithDI();

    submitIdentifier('abc');

    expect(
      await screen.findByText('El formato del email no es válido'),
    ).toBeTruthy();
    expect(screen.getByText('Bienvenido')).toBeTruthy();
    expect(screen.queryByText('Enviar dinero')).toBeNull();
  });

  it('shows a required message and stays on Login for an empty field', async () => {
    renderWithDI();

    submitIdentifier('');

    expect(await screen.findByText('Este campo es requerido')).toBeTruthy();
    expect(screen.getByText('Bienvenido')).toBeTruthy();
  });

  it('returns to Login after logout', async () => {
    renderWithDI();
    await loginAs('juan@example.com');

    fireEvent.press(screen.getByTestId('menu-button'));
    await advanceTimers(DRAWER_ANIMATION_MS);
    fireEvent.press(await screen.findByText('Cerrar Sesión'));

    expect(await screen.findByText('Bienvenido')).toBeTruthy();
    expect(screen.queryByText('Enviar dinero')).toBeNull();
  });
});
