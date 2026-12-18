import React from 'react';
import { render } from '@testing-library/react-native';
import { TransactionListSkeleton } from './TransactionListSkeleton';

describe('TransactionListSkeleton', () => {
  it('renders placeholder rows while the movements load', () => {
    const { getByTestId, getAllByTestId } = render(<TransactionListSkeleton />);

    expect(getByTestId('transactions-skeleton')).toBeTruthy();
    expect(getAllByTestId('transaction-skeleton-row')).toHaveLength(4);
  });
});
