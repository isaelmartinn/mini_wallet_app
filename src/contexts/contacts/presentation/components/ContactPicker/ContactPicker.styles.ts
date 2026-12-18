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
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.outlineVariant,
    backgroundColor: Theme.colors.surfaceContainerLowest,
  },
  title: {
    ...Theme.typography.titleMd,
    color: Theme.colors.onSurface,
  },
  closeButton: {
    paddingVertical: Theme.spacing.xs,
    paddingHorizontal: Theme.spacing.sm,
  },
  closeButtonText: {
    ...Theme.typography.labelLg,
    color: Theme.colors.primary,
  },
  searchContainer: {
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.md,
    backgroundColor: Theme.colors.surfaceContainerLowest,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.outlineVariant,
  },
  searchInput: {
    ...Theme.typography.bodyLg,
    backgroundColor: Theme.colors.surfaceContainerLowest,
    borderRadius: Theme.borderRadius.md,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    borderWidth: 1,
    borderColor: Theme.colors.outlineVariant,
    color: Theme.colors.onSurface,
  },
  listContent: {
    flexGrow: 1,
  },
});
