import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithDI } from '@core/testing/renderWithDI/renderWithDI';
import { resetAppState } from '@core/testing/resetAppState/resetAppState';
import { seedAuthSession } from '@core/testing/seedAuthSession/seedAuthSession';
import { advanceTimers } from '@core/testing/advanceTimers/advanceTimers';
import { forceTransactionOutcome } from '@core/testing/forceRandomOutcome/forceRandomOutcome';

const WALLET_DELAY_MS = 1500;
const TRANSACTION_DELAY_MS = 2000;

describe('Send money flow', () => {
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

  it('sends money to a recipient and shows the reduced balance on Home', async () => {
    renderWithDI();
    await advanceTimers(WALLET_DELAY_MS);

    fireEvent.press(await screen.findByText('Enviar dinero'));

    fireEvent.changeText(screen.getByPlaceholderText('0.00'), '20');
    fireEvent.press(screen.getByText('Continuar'));

    fireEvent.changeText(
      await screen.findByPlaceholderText('Ej: Juan Pérez'),
      'Ana López',
    );
    fireEvent.changeText(
      screen.getByPlaceholderText('10 dígitos'),
      '5512345678',
    );
    fireEvent.press(screen.getByText('Continuar'));

    expect(await screen.findByText('Resumen de transacción')).toBeTruthy();
    expect(screen.getByText('Ana López')).toBeTruthy();
    expect(screen.getAllByText('$20.00').length).toBeGreaterThan(0);

    fireEvent.press(screen.getByText('Confirmar transacción'));
    await advanceTimers(TRANSACTION_DELAY_MS);

    expect(await screen.findByText('¡Transacción exitosa!')).toBeTruthy();

    fireEvent.press(screen.getByText('Volver al inicio'));

    expect(await screen.findByText('$5,815.01')).toBeTruthy();
    expect(screen.queryByText('¡Transacción exitosa!')).toBeNull();
  });
});
