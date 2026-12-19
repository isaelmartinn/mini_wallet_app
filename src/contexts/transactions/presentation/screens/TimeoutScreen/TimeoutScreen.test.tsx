import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AppStackParamList } from '@shared/presentation';
import { TimeoutScreen } from './TimeoutScreen';
import { useTransactionFlowStore } from '@core/di/providers/TransactionsProvider/TransactionsProvider';

jest.mock('@core/di/providers/TransactionsProvider/TransactionsProvider');

const mockNavigation = {
  replace: jest.fn(),
  reset: jest.fn(),
} as unknown as StackNavigationProp<AppStackParamList, 'Timeout'>;

describe('TimeoutScreen', () => {
  const mockReset = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useTransactionFlowStore as unknown as jest.Mock).mockReturnValue({
      reset: mockReset,
    });
  });

  describe('Renderizado', () => {
    it('should render correctly', () => {
      const { getByText } = render(
        <TimeoutScreen navigation={mockNavigation} />,
      );

      expect(getByText('Transacción fallida')).toBeTruthy();
      expect(
        getByText('La transacción tardó demasiado. Intenta de nuevo'),
      ).toBeTruthy();
      expect(getByText('Reintentar')).toBeTruthy();
      expect(getByText('Volver al inicio')).toBeTruthy();
    });
  });

  describe('Navegación - Botón "Reintentar"', () => {
    it('should navigate to AmountScreen when "Reintentar" is pressed', () => {
      const { getByText } = render(
        <TimeoutScreen navigation={mockNavigation} />,
      );

      const tryAgainButton = getByText('Reintentar');
      fireEvent.press(tryAgainButton);

      expect(mockNavigation.reset).toHaveBeenCalledWith({
        index: 1,
        routes: [{ name: 'Home' }, { name: 'Amount' }],
      });
    });

    it('should reset transaction store when navigating to AmountScreen', () => {
      const { getByText } = render(
        <TimeoutScreen navigation={mockNavigation} />,
      );

      const tryAgainButton = getByText('Reintentar');
      fireEvent.press(tryAgainButton);

      expect(mockReset).toHaveBeenCalled();
    });
  });

  describe('Navegación - Botón "Volver al inicio"', () => {
    it('should navigate to Home when "Volver al inicio" is pressed', () => {
      const { getByText } = render(
        <TimeoutScreen navigation={mockNavigation} />,
      );

      const goHomeButton = getByText('Volver al inicio');
      fireEvent.press(goHomeButton);

      expect(mockNavigation.reset).toHaveBeenCalledWith({
        index: 0,
        routes: [{ name: 'Home' }],
      });
    });

    it('should reset transaction store when navigating to Home', () => {
      const { getByText } = render(
        <TimeoutScreen navigation={mockNavigation} />,
      );

      const goHomeButton = getByText('Volver al inicio');
      fireEvent.press(goHomeButton);

      expect(mockReset).toHaveBeenCalled();
    });
  });
});
