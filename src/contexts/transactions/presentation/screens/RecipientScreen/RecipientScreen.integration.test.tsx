import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { type StackNavigationProp } from '@react-navigation/stack';
import { type AppStackParamList } from '@shared/presentation';
import { resetAppState } from '@core/testing/resetAppState/resetAppState';
import { RecipientScreen } from '@contexts/transactions/presentation/screens/RecipientScreen/RecipientScreen';

const navigation = {
  navigate: jest.fn(),
} as unknown as StackNavigationProp<AppStackParamList, 'Recipient'>;

const NAME_PLACEHOLDER = 'Ej: Juan Pérez';
const PHONE_PLACEHOLDER = '10 dígitos';

describe('Recipient screen', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    await resetAppState();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('does not continue to the summary without a recipient', () => {
    render(<RecipientScreen navigation={navigation} />);

    fireEvent.press(screen.getByText('Continuar'));

    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it('does not continue to the summary with only a name', () => {
    render(<RecipientScreen navigation={navigation} />);

    fireEvent.changeText(
      screen.getByPlaceholderText(NAME_PLACEHOLDER),
      'Ana López',
    );
    fireEvent.press(screen.getByText('Continuar'));

    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it('does not continue to the summary with only a phone number', () => {
    render(<RecipientScreen navigation={navigation} />);

    fireEvent.changeText(
      screen.getByPlaceholderText(PHONE_PLACEHOLDER),
      '5512345678',
    );
    fireEvent.press(screen.getByText('Continuar'));

    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it('continues to the summary with a name and a phone number', () => {
    render(<RecipientScreen navigation={navigation} />);

    fireEvent.changeText(
      screen.getByPlaceholderText(NAME_PLACEHOLDER),
      'Ana López',
    );
    fireEvent.changeText(
      screen.getByPlaceholderText(PHONE_PLACEHOLDER),
      '5512345678',
    );
    fireEvent.press(screen.getByText('Continuar'));

    expect(navigation.navigate).toHaveBeenCalledWith('Summary');
  });
});
