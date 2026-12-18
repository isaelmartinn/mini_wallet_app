import { StyleSheet } from 'react-native';
import { Theme } from '@shared/presentation/theme/Theme';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Theme.borderRadius.md,
    gap: Theme.spacing.sm,
    minHeight: 44,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },

  primaryContainer: {
    backgroundColor: Theme.colors.primary,
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.lg,
  },
  tonalContainer: {
    backgroundColor: Theme.colors.primaryContainer,
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.lg,
  },
  secondaryContainer: {
    backgroundColor: Theme.colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Theme.colors.outlineVariant,
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.lg,
  },
  outlineContainer: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Theme.colors.primary,
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.lg,
  },
  ghostContainer: {
    backgroundColor: 'transparent',
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.lg,
  },

  smallContainer: {
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.md,
  },
  mediumContainer: {
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.lg,
  },
  largeContainer: {
    paddingVertical: Theme.spacing.lg,
    paddingHorizontal: Theme.spacing.xl,
  },

  text: {
    fontFamily: Theme.typography.labelLg.fontFamily,
    fontSize: Theme.typography.labelLg.fontSize,
    lineHeight: Theme.typography.labelLg.lineHeight,
    letterSpacing: Theme.typography.labelLg.letterSpacing,
  },
  primaryText: {
    color: Theme.colors.onPrimary,
  },
  tonalText: {
    color: Theme.colors.onPrimary,
  },
  secondaryText: {
    color: Theme.colors.primary,
  },
  outlineText: {
    color: Theme.colors.primary,
  },
  ghostText: {
    color: Theme.colors.primary,
  },

  smallText: {
    fontFamily: Theme.typography.labelSm.fontFamily,
    fontSize: Theme.typography.labelSm.fontSize,
    lineHeight: Theme.typography.labelSm.lineHeight,
  },
  mediumText: {
    fontFamily: Theme.typography.labelLg.fontFamily,
    fontSize: Theme.typography.labelLg.fontSize,
  },
  largeText: {
    fontFamily: Theme.typography.titleMd.fontFamily,
    fontSize: Theme.typography.titleMd.fontSize,
    lineHeight: Theme.typography.titleMd.lineHeight,
  },
});
