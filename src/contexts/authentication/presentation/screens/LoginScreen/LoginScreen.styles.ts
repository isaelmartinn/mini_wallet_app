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
    justifyContent: 'center',
  },
  logoTile: {
    width: 48,
    height: 48,
    borderRadius: Theme.borderRadius.md,
    backgroundColor: Theme.colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Theme.spacing.sm,
  },
  header: {
    marginBottom: Theme.spacing.xl,
    gap: Theme.spacing.sm,
  },
  title: {
    fontFamily: Theme.typography.displayLgMobile.fontFamily,
    fontSize: Theme.typography.displayLgMobile.fontSize,
    lineHeight: Theme.typography.displayLgMobile.lineHeight,
    letterSpacing: Theme.typography.displayLgMobile.letterSpacing,
    color: Theme.colors.onSurface,
  },
  subtitle: {
    fontFamily: Theme.typography.bodyLg.fontFamily,
    fontSize: Theme.typography.bodyLg.fontSize,
    lineHeight: Theme.typography.bodyLg.lineHeight,
    color: Theme.colors.onSurfaceVariant,
  },
  form: {
    gap: Theme.spacing.lg,
  },
});
