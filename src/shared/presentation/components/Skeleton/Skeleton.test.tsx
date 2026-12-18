import React from 'react';
import { render } from '@testing-library/react-native';
import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  it('renders a placeholder with the given test id', () => {
    const { getByTestId } = render(<Skeleton testID="placeholder" />);

    expect(getByTestId('placeholder')).toBeTruthy();
  });

  it('renders without a test id', () => {
    const { toJSON } = render(<Skeleton />);

    expect(toJSON()).toBeTruthy();
  });
});
