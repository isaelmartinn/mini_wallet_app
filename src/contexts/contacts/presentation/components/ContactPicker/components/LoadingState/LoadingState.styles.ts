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
  text: {
    ...Theme.typography.bodyLg,
    color: Theme.colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: Theme.spacing.md,
  },
});
