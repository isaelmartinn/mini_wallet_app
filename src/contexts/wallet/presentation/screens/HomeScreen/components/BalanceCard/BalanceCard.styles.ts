import { StyleSheet } from 'react-native';
import { Theme } from '@shared/presentation';

export const styles = StyleSheet.create({
  container: {
    backgroundColor: Theme.colors.primaryContainer,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.lg,
    marginHorizontal: Theme.spacing.lg,
    marginTop: Theme.spacing.md,
    gap: Theme.spacing.lg,
  },
  header: {
    gap: Theme.spacing.xs,
  },
  greeting: {
    fontFamily: Theme.typography.bodyMd.fontFamily,
    fontSize: Theme.typography.bodyMd.fontSize,
    lineHeight: Theme.typography.bodyMd.lineHeight,
    color: Theme.colors.onPrimary,
    opacity: 0.8,
  },
  label: {
    fontFamily: Theme.typography.labelSm.fontFamily,
    fontSize: Theme.typography.labelSm.fontSize,
    lineHeight: Theme.typography.labelSm.lineHeight,
    color: Theme.colors.onPrimary,
    opacity: 0.8,
  },
  balance: {
    fontFamily: Theme.typography.displayLgMobile.fontFamily,
    fontSize: Theme.typography.displayLgMobile.fontSize,
    lineHeight: Theme.typography.displayLgMobile.lineHeight,
    letterSpacing: Theme.typography.displayLgMobile.letterSpacing,
    color: Theme.colors.onPrimary,
    fontVariant: ['tabular-nums'],
  },
  balanceSkeleton: {
    width: 160,
    height: 32,
    marginVertical: Theme.spacing.xs,
    backgroundColor: Theme.colors.onPrimary,
    opacity: 0.3,
  },
  errorContainer: {
    alignItems: 'flex-start',
    gap: Theme.spacing.sm,
  },
  errorText: {
    fontFamily: Theme.typography.bodyLg.fontFamily,
    fontSize: Theme.typography.bodyLg.fontSize,
    lineHeight: Theme.typography.bodyLg.lineHeight,
    color: Theme.colors.onPrimary,
  },
});
