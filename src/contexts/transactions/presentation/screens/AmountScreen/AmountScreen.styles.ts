import { StyleSheet } from 'react-native';
import { Theme } from '@shared/presentation';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Theme.spacing.section,
  },
  title: {
    fontFamily: Theme.typography.headlineMd.fontFamily,
    fontSize: Theme.typography.headlineMd.fontSize,
    lineHeight: Theme.typography.headlineMd.lineHeight,
    letterSpacing: Theme.typography.headlineMd.letterSpacing,
    color: Theme.colors.onSurface,
    marginBottom: Theme.spacing.lg,
    textAlign: 'center',
  },
  balanceLabel: {
    fontFamily: Theme.typography.bodyMd.fontFamily,
    fontSize: Theme.typography.bodyMd.fontSize,
    lineHeight: Theme.typography.bodyMd.lineHeight,
    color: Theme.colors.onSurfaceVariant,
    marginBottom: Theme.spacing.xs,
  },
  balanceAmount: {
    fontFamily: Theme.typography.labelLg.fontFamily,
    fontSize: Theme.typography.labelLg.fontSize,
    lineHeight: Theme.typography.labelLg.lineHeight,
    color: Theme.colors.primary,
    fontVariant: ['tabular-nums'],
  },
  balanceSkeleton: {
    width: 160,
    height: 28,
    marginVertical: Theme.spacing.xs,
  },
  balanceErrorContainer: {
    alignItems: 'center',
    gap: Theme.spacing.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
    backgroundColor: Theme.colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Theme.colors.outlineVariant,
    borderRadius: Theme.borderRadius.lg,
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.xl,
    marginBottom: Theme.spacing.md,
  },
  currencySymbol: {
    fontFamily: Theme.typography.displayLgMobile.fontFamily,
    fontSize: Theme.typography.displayLgMobile.fontSize,
    lineHeight: Theme.typography.displayLgMobile.lineHeight,
    color: Theme.colors.onSurface,
    marginRight: Theme.spacing.sm,
  },
  amountInput: {
    flexShrink: 1,
    fontFamily: Theme.typography.displayLgMobile.fontFamily,
    fontSize: Theme.typography.displayLgMobile.fontSize,
    lineHeight: Theme.typography.displayLgMobile.lineHeight,
    letterSpacing: Theme.typography.displayLgMobile.letterSpacing,
    color: Theme.colors.onSurface,
    textAlign: 'left',
    minWidth: 100,
    maxWidth: 250,
    padding: 0,
    margin: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    fontVariant: ['tabular-nums'],
  },
  errorContainer: {
    marginTop: Theme.spacing.md,
    alignItems: 'center',
  },
  errorText: {
    fontFamily: Theme.typography.bodyMd.fontFamily,
    fontSize: Theme.typography.bodyMd.fontSize,
    lineHeight: Theme.typography.bodyMd.lineHeight,
    color: Theme.colors.error,
    textAlign: 'center',
  },
  footer: {
    padding: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xl,
  },
});
