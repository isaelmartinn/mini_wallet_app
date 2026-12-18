import React from 'react';
import { View } from 'react-native';
import { Skeleton } from '@shared/presentation';
import { styles } from './TransactionListSkeleton.styles';

const ROW_KEYS = ['row-1', 'row-2', 'row-3', 'row-4'];

export const TransactionListSkeleton: React.FC = () => (
  <View testID="transactions-skeleton">
    {ROW_KEYS.map(key => (
      <View key={key} style={styles.row} testID="transaction-skeleton-row">
        <Skeleton style={styles.avatar} />
        <View style={styles.content}>
          <Skeleton style={styles.description} />
          <Skeleton style={styles.meta} />
        </View>
        <Skeleton style={styles.amount} />
      </View>
    ))}
  </View>
);
