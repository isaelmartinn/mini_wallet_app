import { StyleSheet } from 'react-native';
import { Theme } from '@shared/presentation';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.section,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconTile: {
    width: 64,
    height: 64,
    borderRadius: Theme.borderRadius.full,
    backgroundColor: Theme.colors.successContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Theme.spacing.md,
  },
  title: {
    fontFamily: Theme.typography.headlineMd.fontFamily,
    fontSize: Theme.typography.headlineMd.fontSize,
    lineHeight: Theme.typography.headlineMd.lineHeight,
    letterSpacing: Theme.typography.headlineMd.letterSpacing,
    color: Theme.colors.onSurface,
    marginBottom: Theme.spacing.sm,
    textAlign: 'center',
  },
  message: {
    fontFamily: Theme.typography.bodyLg.fontFamily,
    fontSize: Theme.typography.bodyLg.fontSize,
    lineHeight: Theme.typography.bodyLg.lineHeight,
    color: Theme.colors.onSurfaceVariant,
    textAlign: 'center',
    marginBottom: Theme.spacing.xl,
    paddingHorizontal: Theme.spacing.md,
  },
  receiptCard: {
    width: '100%',
    backgroundColor: Theme.colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Theme.colors.outlineVariant,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.xl,
    gap: Theme.spacing.md,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Theme.spacing.md,
  },
  receiptLabel: {
    fontFamily: Theme.typography.bodyMd.fontFamily,
    fontSize: Theme.typography.bodyMd.fontSize,
    lineHeight: Theme.typography.bodyMd.lineHeight,
    color: Theme.colors.onSurfaceVariant,
  },
  receiptValue: {
    fontFamily: Theme.typography.labelLg.fontFamily,
    fontSize: Theme.typography.labelLg.fontSize,
    lineHeight: Theme.typography.labelLg.lineHeight,
    color: Theme.colors.onSurface,
    textAlign: 'right',
    flex: 1,
  },
  transactionIdValue: {
    fontFamily: Theme.typography.monoSm.fontFamily,
    fontSize: Theme.typography.monoSm.fontSize,
    lineHeight: Theme.typography.monoSm.lineHeight,
    color: Theme.colors.onSurface,
  },
  amountValue: {
    fontFamily: Theme.typography.titleMd.fontFamily,
    fontSize: Theme.typography.titleMd.fontSize,
    lineHeight: Theme.typography.titleMd.lineHeight,
    color: Theme.colors.primary,
    fontVariant: ['tabular-nums'],
  },
  divider: {
    height: 1,
    backgroundColor: Theme.colors.outlineVariant,
  },
  actions: {
    width: '100%',
    gap: Theme.spacing.md,
  },
});
