import { StyleSheet } from 'react-native';
import { Theme } from '@shared/presentation';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.xl,
  },
  header: {
    marginBottom: Theme.spacing.xl,
    gap: Theme.spacing.xs,
  },
  title: {
    fontFamily: Theme.typography.headlineMd.fontFamily,
    fontSize: Theme.typography.headlineMd.fontSize,
    lineHeight: Theme.typography.headlineMd.lineHeight,
    letterSpacing: Theme.typography.headlineMd.letterSpacing,
    color: Theme.colors.onSurface,
  },
  subtitle: {
    fontFamily: Theme.typography.bodyMd.fontFamily,
    fontSize: Theme.typography.bodyMd.fontSize,
    lineHeight: Theme.typography.bodyMd.lineHeight,
    color: Theme.colors.onSurfaceVariant,
  },
  form: {
    gap: Theme.spacing.lg,
  },
  inputGroup: {
    marginBottom: Theme.spacing.md,
  },
  label: {
    fontFamily: Theme.typography.labelSm.fontFamily,
    fontSize: Theme.typography.labelSm.fontSize,
    lineHeight: Theme.typography.labelSm.lineHeight,
    color: Theme.colors.onSurface,
    marginBottom: Theme.spacing.sm,
  },
  footer: {
    padding: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xl,
  },
});
