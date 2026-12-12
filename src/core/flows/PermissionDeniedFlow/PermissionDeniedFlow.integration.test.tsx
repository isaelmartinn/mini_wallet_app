import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithDI } from '@core/testing/renderWithDI/renderWithDI';
import { resetAppState } from '@core/testing/resetAppState/resetAppState';
import { seedAuthSession } from '@core/testing/seedAuthSession/seedAuthSession';
import { advanceTimers } from '@core/testing/advanceTimers/advanceTimers';
import { forceTransactionOutcome } from '@core/testing/forceRandomOutcome/forceRandomOutcome';
import { mockContactsModule } from '@core/testing/mockContactsModule/mockContactsModule';

const WALLET_DELAY_MS = 1500;

describe('Contacts permission denied flow', () => {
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

  it('falls back to a manual recipient and reaches the summary', async () => {
    const contactsModule = mockContactsModule();
    contactsModule.requestPermission.mockResolvedValue({
      granted: false,
      canAskAgain: false,
    });

    renderWithDI();
    await advanceTimers(WALLET_DELAY_MS);

    fireEvent.press(await screen.findByText('Enviar dinero'));
    fireEvent.changeText(screen.getByPlaceholderText('0.00'), '20');
    fireEvent.press(screen.getByText('Continuar'));

    fireEvent.press(await screen.findByText('📱 Seleccionar de contactos'));
    fireEvent.press(await screen.findByText('Ingresar manualmente'));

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
    expect(contactsModule.getContacts).not.toHaveBeenCalled();
  });
});
