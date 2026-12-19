import React from 'react';
import { act, fireEvent, render } from '@testing-library/react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RecipientScreen } from './RecipientScreen';
import { ContactPicker } from '@contexts/contacts';
import { type ContactDto } from '@contexts/contacts';
import { di } from '@core/di/container';
import { useTransactionFlowStore } from '@core/di/providers/TransactionsProvider/TransactionsProvider';
import { createTransactionFlowStore } from '@contexts/transactions/presentation/store/transactionFlowStore/transactionFlowStore';
import { ProcessTransactionUseCase } from '@contexts/transactions/application/use-cases/ProcessTransactionUseCase/ProcessTransactionUseCase';
import { SetAmountUseCase } from '@contexts/transactions/application/use-cases/SetAmountUseCase/SetAmountUseCase';
import { SetRecipientUseCase } from '@contexts/transactions/application/use-cases/SetRecipientUseCase/SetRecipientUseCase';
import { TransactionValidationService } from '@contexts/transactions/domain/services/TransactionValidationService/TransactionValidationService';
import { type IWalletGateway } from '@contexts/transactions/domain/repositories/IWalletGateway/IWalletGateway';
import { type ITransactionsRepository } from '@contexts/transactions/domain/repositories/ITransactionsRepository/ITransactionsRepository';
import { Result } from '@shared/domain';
import { MXN, Money } from '@shared/domain';
import { AppStackParamList } from '@shared/presentation';

jest.mock('@core/di/container', () => ({
  di: { contacts: { isAvailable: true } },
}));
jest.mock('@contexts/contacts', () => ({
  ContactPicker: jest.fn(() => null),
}));
jest.mock(
  '@core/di/providers/TransactionsProvider/TransactionsProvider',
  () => ({
    useTransactionFlowStore: jest.fn(),
  }),
);

type PickerProps = React.ComponentProps<typeof ContactPicker>;

const mockContactPicker = ContactPicker as unknown as jest.Mock;
const mockUseTransactionFlowStore =
  useTransactionFlowStore as unknown as jest.Mock;

const mockNavigation = {
  navigate: jest.fn(),
} as unknown as StackNavigationProp<AppStackParamList, 'Recipient'>;

const lastPickerProps = (): PickerProps =>
  mockContactPicker.mock.lastCall?.[0] as PickerProps;

const contact: ContactDto = {
  id: '1',
  name: 'Ana López',
  phoneNumber: '+521234567890',
};

describe('RecipientScreen', () => {
  let repository: jest.Mocked<ITransactionsRepository>;
  let walletGateway: jest.Mocked<IWalletGateway>;
  let store: ReturnType<typeof buildStore>;

  function buildStore() {
    const validation = new TransactionValidationService();

    return createTransactionFlowStore({
      setAmountUseCase: new SetAmountUseCase(walletGateway, validation),
      setRecipientUseCase: new SetRecipientUseCase(validation),
      processTransactionUseCase: new ProcessTransactionUseCase(
        repository,
        walletGateway,
        validation,
      ),
    });
  }

  beforeEach(() => {
    jest.clearAllMocks();
    repository = { sendMoney: jest.fn() };
    walletGateway = {
      getBalance: jest
        .fn()
        .mockReturnValue(
          Result.ok(Money.fromDecimalString('1000', MXN).getOrThrow()),
        ),
      recordDebit: jest.fn().mockResolvedValue(Result.ok(undefined)),
    };
    store = buildStore();
    mockUseTransactionFlowStore.mockImplementation(store);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders the recipient form', () => {
    const { getByText, getByPlaceholderText } = render(
      <RecipientScreen navigation={mockNavigation} />,
    );

    expect(getByText('¿A quién le envías?')).toBeTruthy();
    expect(getByPlaceholderText('Ej: Juan Pérez')).toBeTruthy();
    expect(getByPlaceholderText('10 dígitos')).toBeTruthy();
  });

  it('shows the contacts button when contacts are available', () => {
    const { getByText } = render(
      <RecipientScreen navigation={mockNavigation} />,
    );

    expect(getByText(/Seleccionar de contactos/)).toBeTruthy();
  });

  it('hides the contacts button when contacts are not available', () => {
    jest.replaceProperty(di.contacts, 'isAvailable', false);

    const { queryByText } = render(
      <RecipientScreen navigation={mockNavigation} />,
    );

    expect(queryByText(/Seleccionar de contactos/)).toBeNull();
  });

  it('opens the contact picker when the contacts button is pressed', () => {
    const { getByText } = render(
      <RecipientScreen navigation={mockNavigation} />,
    );

    fireEvent.press(getByText(/Seleccionar de contactos/));

    expect(lastPickerProps().visible).toBe(true);
  });

  it('keeps only the digits of the phone number when typed by hand', () => {
    const { getByPlaceholderText } = render(
      <RecipientScreen navigation={mockNavigation} />,
    );

    fireEvent.changeText(getByPlaceholderText('10 dígitos'), '12-34ab');

    expect(getByPlaceholderText('10 dígitos').props.value).toBe('1234');
  });

  it('fills the name and phone with the contact picked from the list', () => {
    const { getByPlaceholderText, getByDisplayValue } = render(
      <RecipientScreen navigation={mockNavigation} />,
    );

    act(() => lastPickerProps().onSelectContact(contact));

    expect(getByDisplayValue('Ana López')).toBeTruthy();
    expect(getByDisplayValue('+521234567890')).toBeTruthy();
    expect(getByPlaceholderText('Ej: +521234567890')).toBeTruthy();
  });

  it('continues to the summary with a valid recipient', () => {
    const { getByPlaceholderText, getByText } = render(
      <RecipientScreen navigation={mockNavigation} />,
    );

    fireEvent.changeText(getByPlaceholderText('Ej: Juan Pérez'), 'Juan Pérez');
    fireEvent.changeText(getByPlaceholderText('10 dígitos'), '1234567890');
    fireEvent.press(getByText('Continuar'));

    expect(mockNavigation.navigate).toHaveBeenCalledWith('Summary');
    expect(store.getState().draft.recipient?.name.value).toBe('Juan Pérez');
    expect(store.getState().draft.recipient?.accountOrPhone.value).toBe(
      '1234567890',
    );
  });

  it('stores the contact with the phone number normalized without the country code', () => {
    const { getByText } = render(
      <RecipientScreen navigation={mockNavigation} />,
    );

    act(() => lastPickerProps().onSelectContact(contact));
    fireEvent.press(getByText('Continuar'));

    expect(store.getState().draft.recipient?.name.value).toBe('Ana López');
    expect(store.getState().draft.recipient?.accountOrPhone.value).toBe(
      '1234567890',
    );
  });

  it('shows the name and phone errors and stays on the screen', () => {
    const { getByPlaceholderText, getByText, queryByText } = render(
      <RecipientScreen navigation={mockNavigation} />,
    );

    fireEvent.changeText(getByPlaceholderText('Ej: Juan Pérez'), 'AB');
    fireEvent.changeText(getByPlaceholderText('10 dígitos'), '123456789');
    fireEvent.press(getByText('Continuar'));

    expect(
      getByText('El nombre debe tener al menos 3 caracteres'),
    ).toBeTruthy();
    expect(
      getByText('Ingresa un número de teléfono válido (10 dígitos)'),
    ).toBeTruthy();
    expect(mockNavigation.navigate).not.toHaveBeenCalled();
    expect(queryByText('Destinatario no válido')).toBeNull();
  });

  it('clears the name error when the name changes', () => {
    const { getByPlaceholderText, getByText, queryByText } = render(
      <RecipientScreen navigation={mockNavigation} />,
    );

    fireEvent.changeText(getByPlaceholderText('Ej: Juan Pérez'), 'AB');
    fireEvent.changeText(getByPlaceholderText('10 dígitos'), '1234567890');
    fireEvent.press(getByText('Continuar'));
    fireEvent.changeText(getByPlaceholderText('Ej: Juan Pérez'), 'Juan Pérez');

    expect(
      queryByText('El nombre debe tener al menos 3 caracteres'),
    ).toBeNull();
  });

  it('does not continue while the name or the phone is empty', () => {
    const { getByPlaceholderText, getByText } = render(
      <RecipientScreen navigation={mockNavigation} />,
    );

    fireEvent.changeText(getByPlaceholderText('Ej: Juan Pérez'), 'Juan Pérez');
    fireEvent.press(getByText('Continuar'));

    expect(mockNavigation.navigate).not.toHaveBeenCalled();
    expect(store.getState().draft.recipient).toBeNull();
  });
});
