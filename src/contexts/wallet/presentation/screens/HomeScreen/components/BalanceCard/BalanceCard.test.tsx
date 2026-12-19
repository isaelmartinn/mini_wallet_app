import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { BalanceCard } from './BalanceCard';
import { MXN, Money } from '@shared/domain';

const pesos = (value: string): Money =>
  Money.fromDecimalString(value, MXN).getOrThrow();

describe('BalanceCard', () => {
  it('should render balance correctly', () => {
    const { getByText } = render(<BalanceCard balance={pesos('5000')} />);

    expect(getByText('$5,000.00')).toBeTruthy();
  });

  it('should render user name when provided', () => {
    const { getByText } = render(
      <BalanceCard balance={pesos('5000')} userName="Juan" />,
    );

    expect(getByText('Hola, Juan')).toBeTruthy();
  });

  it('should render default user name when not provided', () => {
    const { getByText } = render(<BalanceCard balance={pesos('5000')} />);

    expect(getByText('Hola, Usuario')).toBeTruthy();
  });

  it('should render label', () => {
    const { getByText } = render(<BalanceCard balance={pesos('5000')} />);

    expect(getByText('Saldo disponible')).toBeTruthy();
  });

  it('should format zero balance correctly', () => {
    const { getByText } = render(<BalanceCard balance={pesos('0')} />);

    expect(getByText('$0.00')).toBeTruthy();
  });

  it('should format large balance correctly', () => {
    const { getByText } = render(<BalanceCard balance={pesos('1234567.89')} />);

    expect(getByText('$1,234,567.89')).toBeTruthy();
  });

  it('shows the send money button and calls onSendMoney when pressed', () => {
    const onSendMoney = jest.fn();
    const { getByText } = render(
      <BalanceCard balance={pesos('5000')} onSendMoney={onSendMoney} />,
    );

    fireEvent.press(getByText('Enviar dinero'));

    expect(onSendMoney).toHaveBeenCalledTimes(1);
  });

  it('hides the send money button when there is no handler', () => {
    const { queryByText } = render(<BalanceCard balance={pesos('5000')} />);

    expect(queryByText('Enviar dinero')).toBeNull();
  });

  it('shows a skeleton instead of the balance while loading', () => {
    const { getByTestId, queryByText } = render(
      <BalanceCard balance={pesos('0')} isLoading />,
    );

    expect(getByTestId('balance-skeleton')).toBeTruthy();
    expect(queryByText('$0.00')).toBeNull();
  });

  it('shows the error message and a retry button instead of the balance when it fails', () => {
    const { getByText, queryByText } = render(
      <BalanceCard balance={pesos('0')} hasError onRetry={jest.fn()} />,
    );

    expect(getByText('No pudimos cargar tu saldo')).toBeTruthy();
    expect(getByText('Reintentar')).toBeTruthy();
    expect(queryByText('$0.00')).toBeNull();
  });

  it('hides the retry button when the error has no retry handler', () => {
    const { getByText, queryByText } = render(
      <BalanceCard balance={pesos('0')} hasError />,
    );

    expect(getByText('No pudimos cargar tu saldo')).toBeTruthy();
    expect(queryByText('Reintentar')).toBeNull();
  });

  it('calls onRetry when the balance retry button is pressed', () => {
    const onRetry = jest.fn();
    const { getByText } = render(
      <BalanceCard balance={pesos('0')} hasError onRetry={onRetry} />,
    );

    fireEvent.press(getByText('Reintentar'));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
