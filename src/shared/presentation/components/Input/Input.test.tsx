import React from 'react';
import { Text } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { Input } from './Input';

describe('Input', () => {
  describe('Rendering', () => {
    it('should render the label when provided', () => {
      const { getByText } = render(<Input label="Monto" />);
      expect(getByText('Monto')).toBeTruthy();
    });

    it('should render the error message when provided', () => {
      const { getByText } = render(<Input error="Campo requerido" />);
      expect(getByText('Campo requerido')).toBeTruthy();
    });

    it('should not render an error message when none is provided', () => {
      const { queryByText } = render(<Input label="Monto" />);
      expect(queryByText('Campo requerido')).toBeNull();
    });

    it('should render left and right icons', () => {
      const { getByText } = render(
        <Input leftIcon={<Text>left</Text>} rightIcon={<Text>right</Text>} />,
      );
      expect(getByText('left')).toBeTruthy();
      expect(getByText('right')).toBeTruthy();
    });
  });

  describe('Behavior', () => {
    it('should forward TextInput props and report text changes', () => {
      const onChangeText = jest.fn();
      const { getByPlaceholderText } = render(
        <Input placeholder="Buscar" onChangeText={onChangeText} />,
      );

      fireEvent.changeText(getByPlaceholderText('Buscar'), '1500');

      expect(onChangeText).toHaveBeenCalledWith('1500');
    });

    it('should call onRightIconPress when the right icon is pressed', () => {
      const onRightIconPress = jest.fn();
      const { getByText } = render(
        <Input
          rightIcon={<Text>eye</Text>}
          onRightIconPress={onRightIconPress}
        />,
      );

      fireEvent.press(getByText('eye'));

      expect(onRightIconPress).toHaveBeenCalledTimes(1);
    });

    it('should not fail when the right icon is pressed without a handler', () => {
      const { getByText } = render(<Input rightIcon={<Text>eye</Text>} />);

      expect(() => fireEvent.press(getByText('eye'))).not.toThrow();
    });
  });
});
