import { StyleSheet } from 'react-native';
import { Theme } from '@shared/presentation';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.outlineVariant,
    backgroundColor: Theme.colors.surfaceContainerLowest,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: Theme.borderRadius.full,
    backgroundColor: Theme.colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Theme.spacing.md,
  },
  avatarText: {
    ...Theme.typography.titleMd,
    color: Theme.colors.onPrimary,
  },
  info: {
    flex: 1,
  },
  name: {
    ...Theme.typography.bodyLg,
    color: Theme.colors.onSurface,
    marginBottom: Theme.spacing.xs,
  },
  phone: {
    ...Theme.typography.bodyMd,
    color: Theme.colors.onSurfaceVariant,
  },
});
