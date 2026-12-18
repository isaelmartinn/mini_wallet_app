import { StyleSheet } from 'react-native';
import { Theme } from '@shared/presentation';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.md,
    backgroundColor: Theme.colors.background,
  },
  headerTitle: {
    fontFamily: Theme.typography.titleMd.fontFamily,
    fontSize: Theme.typography.titleMd.fontSize,
    lineHeight: Theme.typography.titleMd.lineHeight,
    letterSpacing: Theme.typography.titleMd.letterSpacing,
    color: Theme.colors.onSurface,
  },
  emptyList: {
    flexGrow: 1,
  },
});
