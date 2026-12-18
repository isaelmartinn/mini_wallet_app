import { StyleSheet } from 'react-native';
import { Theme } from '@shared/presentation';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.background,
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.outlineVariant,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: Theme.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Theme.spacing.md,
  },
  iconIncoming: {
    backgroundColor: Theme.colors.successContainer,
  },
  iconOutgoing: {
    backgroundColor: Theme.colors.surfaceContainer,
  },
  content: {
    flex: 1,
    marginRight: Theme.spacing.sm,
    gap: Theme.spacing.xs,
  },
  description: {
    fontFamily: Theme.typography.bodyLg.fontFamily,
    fontSize: Theme.typography.bodyLg.fontSize,
    lineHeight: Theme.typography.bodyLg.lineHeight,
    color: Theme.colors.onSurface,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  date: {
    fontFamily: Theme.typography.labelSm.fontFamily,
    fontSize: Theme.typography.labelSm.fontSize,
    lineHeight: Theme.typography.labelSm.lineHeight,
    color: Theme.colors.onSurfaceVariant,
  },
  pendingBadge: {
    fontFamily: Theme.typography.labelSm.fontFamily,
    fontSize: Theme.typography.labelSm.fontSize,
    lineHeight: Theme.typography.labelSm.lineHeight,
    color: Theme.colors.warning,
    marginLeft: Theme.spacing.sm,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontFamily: Theme.typography.titleMd.fontFamily,
    fontSize: Theme.typography.titleMd.fontSize,
    lineHeight: Theme.typography.titleMd.lineHeight,
    fontVariant: ['tabular-nums'],
  },
  amountIncoming: {
    color: Theme.colors.success,
  },
  amountOutgoing: {
    color: Theme.colors.onSurface,
  },
});
