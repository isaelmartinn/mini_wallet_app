import { screen } from '@testing-library/react-native';
import { renderWithDI } from '@core/testing/renderWithDI/renderWithDI';
import { resetAppState } from '@core/testing/resetAppState/resetAppState';
import { seedAuthSession } from '@core/testing/seedAuthSession/seedAuthSession';
import { advanceTimers } from '@core/testing/advanceTimers/advanceTimers';
import { forceTransactionOutcome } from '@core/testing/forceRandomOutcome/forceRandomOutcome';

const WALLET_DELAY_MS = 1500;

describe('Session restore flow', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    await resetAppState();
    forceTransactionOutcome('success');
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('opens Home with the stored user when a session exists', async () => {
    await seedAuthSession();
    renderWithDI();

    await advanceTimers(WALLET_DELAY_MS);

    expect(await screen.findByText('Hola, Juan Pérez')).toBeTruthy();
    expect(screen.getByText('$5,835.01')).toBeTruthy();
    expect(screen.queryByText('Bienvenido')).toBeNull();
  });

  it('opens Login when no session exists', async () => {
    renderWithDI();

    expect(await screen.findByText('Bienvenido')).toBeTruthy();
    expect(screen.queryByText('Enviar dinero')).toBeNull();
  });
});
