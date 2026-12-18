import React from 'react';
import { FlatList, RefreshControl, View, Text } from 'react-native';
import { Transaction } from '@contexts/wallet/domain/entities/Transaction/Transaction';
import { TransactionItem } from '../TransactionItem/TransactionItem';
import { EmptyState } from './components/EmptyState/EmptyState';
import { ErrorState } from './components/ErrorState/ErrorState';
import { TransactionListSkeleton } from './components/TransactionListSkeleton/TransactionListSkeleton';
import { styles } from './TransactionList.styles';
import { Theme } from '@shared/presentation';

interface TransactionListProps {
  transactions: Transaction[];
  isLoading: boolean;
  isRefreshing: boolean;
  onRefresh: () => void;
  hasError: boolean;
  onRetry: () => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  isLoading,
  isRefreshing,
  onRefresh,
  hasError,
  onRetry,
}) => {
  if (isLoading && transactions.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Movimientos recientes</Text>
        </View>
        <TransactionListSkeleton />
      </View>
    );
  }

  if (hasError && transactions.length === 0) {
    return <ErrorState onRetry={onRetry} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Movimientos recientes</Text>
      </View>
      <FlatList
        data={transactions}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <TransactionItem transaction={item} />}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={Theme.colors.primary}
            colors={[Theme.colors.primary]}
          />
        }
        ListEmptyComponent={EmptyState}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          transactions.length === 0 ? styles.emptyList : undefined
        }
      />
    </View>
  );
};
