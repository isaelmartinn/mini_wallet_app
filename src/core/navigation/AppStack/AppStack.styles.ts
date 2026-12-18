import { StyleSheet } from 'react-native';
import { Theme } from '@shared/presentation';

export const styles = StyleSheet.create({
  stackHeader: {
    backgroundColor: Theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.outlineVariant,
    elevation: 0,
    shadowOpacity: 0,
  },
  stackHeaderTitle: {
    fontFamily: Theme.typography.titleMd.fontFamily,
    fontSize: Theme.typography.titleMd.fontSize,
    lineHeight: Theme.typography.titleMd.lineHeight,
    color: Theme.colors.onSurface,
  },
  drawer: {
    width: 312,
    maxWidth: '82%',
    backgroundColor: Theme.colors.surfaceContainerLowest,
    borderLeftWidth: 1,
    borderLeftColor: Theme.colors.outlineVariant,
  },
});
