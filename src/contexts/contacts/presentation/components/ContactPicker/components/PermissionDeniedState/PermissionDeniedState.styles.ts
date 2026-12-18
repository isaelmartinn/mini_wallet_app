import { StyleSheet } from 'react-native';
import { Theme } from '@shared/presentation';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.xl,
    paddingVertical: Theme.spacing.section,
  },
  icon: {
    fontSize: 64,
    marginBottom: Theme.spacing.lg,
  },
  title: {
    ...Theme.typography.titleMd,
    color: Theme.colors.error,
    textAlign: 'center',
    marginBottom: Theme.spacing.md,
  },
  message: {
    ...Theme.typography.bodyLg,
    color: Theme.colors.onSurfaceVariant,
    textAlign: 'center',
    marginBottom: Theme.spacing.xl,
    lineHeight: 24,
  },
  error: {
    ...Theme.typography.bodyMd,
    color: Theme.colors.error,
    textAlign: 'center',
    marginBottom: Theme.spacing.md,
  },
  buttonPrimary: {
    backgroundColor: Theme.colors.primary,
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.xl,
    borderRadius: Theme.borderRadius.md,
    marginBottom: Theme.spacing.md,
    width: '100%',
    alignItems: 'center',
  },
  buttonSecondary: {
    backgroundColor: Theme.colors.surfaceContainerLowest,
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.xl,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1,
    borderColor: Theme.colors.outlineVariant,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    ...Theme.typography.labelLg,
    color: Theme.colors.onSurface,
  },
  buttonTextPrimary: {
    ...Theme.typography.labelLg,
    color: Theme.colors.onPrimary,
  },
});
