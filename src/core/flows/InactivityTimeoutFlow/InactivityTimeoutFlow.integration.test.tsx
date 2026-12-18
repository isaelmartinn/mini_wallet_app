import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithDI } from '@core/testing/renderWithDI/renderWithDI';
import { resetAppState } from '@core/testing/resetAppState/resetAppState';
import { seedAuthSession } from '@core/testing/seedAuthSession/seedAuthSession';
import { advanceTimers } from '@core/testing/advanceTimers/advanceTimers';
import { forceTransactionOutcome } from '@core/testing/forceRandomOutcome/forceRandomOutcome';

const WALLET_DELAY_MS = 1500;
const INACTIVITY_TIMEOUT_MS = 60_000;

describe('Inactivity timeout flow', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    await resetAppState();
    await seedAuthSession();
    forceTransactionOutcome('success');
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('shows the timeout screen after inactivity and returns Home', async () => {
    renderWithDI();
    await advanceTimers(WALLET_DELAY_MS);

    fireEvent.press(await screen.findByText('Enviar dinero'));

    await advanceTimers(INACTIVITY_TIMEOUT_MS - 1);
    expect(screen.queryByText('Transacción fallida')).toBeNull();

    await advanceTimers(1);
    expect(await screen.findByText('Transacción fallida')).toBeTruthy();

    fireEvent.press(screen.getByText('Volver al inicio'));

    expect(await screen.findByText('$5,835.01')).toBeTruthy();
    expect(screen.queryByText('Transacción fallida')).toBeNull();
  });
});
