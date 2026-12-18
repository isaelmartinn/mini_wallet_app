import { StyleSheet } from 'react-native';
import { Theme } from '@shared/presentation';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.md,
    backgroundColor: Theme.colors.background,
  },
  headerTitle: {
    fontFamily: Theme.typography.headlineMd.fontFamily,
    fontSize: Theme.typography.headlineMd.fontSize,
    lineHeight: Theme.typography.headlineMd.lineHeight,
    letterSpacing: Theme.typography.headlineMd.letterSpacing,
    color: Theme.colors.onSurface,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: Theme.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Theme.colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Theme.colors.outlineVariant,
  },
});
