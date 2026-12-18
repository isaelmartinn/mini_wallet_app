import { StyleSheet } from 'react-native';
import { Theme } from '@shared/presentation';

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.background,
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.outlineVariant,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: Theme.borderRadius.full,
    marginRight: Theme.spacing.md,
  },
  content: {
    flex: 1,
    gap: Theme.spacing.xs,
    marginRight: Theme.spacing.sm,
  },
  description: {
    width: '70%',
    height: 16,
  },
  meta: {
    width: '40%',
    height: 12,
  },
  amount: {
    width: 64,
    height: 16,
  },
});
