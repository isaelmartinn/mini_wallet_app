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
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconTile: {
    width: 64,
    height: 64,
    borderRadius: Theme.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Theme.spacing.md,
  },
  errorTile: {
    backgroundColor: Theme.colors.errorContainer,
  },
  warningTile: {
    backgroundColor: Theme.colors.warningContainer,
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
  actions: {
    width: '100%',
    gap: Theme.spacing.md,
  },
});
