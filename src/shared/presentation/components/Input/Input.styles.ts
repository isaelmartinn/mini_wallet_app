import { StyleSheet } from 'react-native';
import { Theme } from '@shared/presentation/theme/Theme';

export const styles = StyleSheet.create({
  container: {
    marginBottom: Theme.spacing.md,
  },
  label: {
    fontFamily: Theme.typography.labelSm.fontFamily,
    fontSize: Theme.typography.labelSm.fontSize,
    lineHeight: Theme.typography.labelSm.lineHeight,
    letterSpacing: Theme.typography.labelSm.letterSpacing,
    color: Theme.colors.onSurface,
    marginBottom: Theme.spacing.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Theme.colors.outlineVariant,
    borderRadius: Theme.borderRadius.md,
    paddingHorizontal: Theme.spacing.md,
    minHeight: 48,
  },
  inputFocused: {
    borderColor: Theme.colors.primary,
  },
  inputError: {
    borderColor: Theme.colors.error,
  },
  input: {
    flex: 1,
    fontFamily: Theme.typography.bodyLg.fontFamily,
    fontSize: Theme.typography.bodyLg.fontSize,
    lineHeight: Theme.typography.bodyLg.lineHeight,
    color: Theme.colors.onSurface,
    paddingVertical: Theme.spacing.sm,
  },
  inputWithLeftIcon: {
    marginLeft: Theme.spacing.sm,
  },
  leftIcon: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: Theme.spacing.sm,
  },
  errorText: {
    fontFamily: Theme.typography.labelSm.fontFamily,
    fontSize: Theme.typography.labelSm.fontSize,
    lineHeight: Theme.typography.labelSm.lineHeight,
    color: Theme.colors.error,
    marginTop: Theme.spacing.xs,
  },
  placeholder: {
    color: Theme.colors.outline,
  },
});
