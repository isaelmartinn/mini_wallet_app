const fontFamily = {
  instrumentSansBold: 'InstrumentSans-Bold',
  instrumentSansSemiBold: 'InstrumentSans-SemiBold',
  manropeMedium: 'Manrope-Medium',
  manropeSemiBold: 'Manrope-SemiBold',
  redHatMonoMedium: 'RedHatMono-Medium',
} as const;

export const Theme = {
  colors: {
    primary: '#004349',
    onPrimary: '#FFFFFF',
    primaryContainer: '#0F5C63',
    success: '#0D6832',
    successContainer: '#D8F5E3',
    warning: '#8F4F00',
    warningContainer: '#FFE8CC',
    error: '#BA1A1A',
    errorContainer: '#FFDAD6',
    background: '#F2F6F4',
    surfaceContainerLowest: '#FFFFFF',
    surfaceContainerLow: '#E9F0ED',
    surfaceContainer: '#E1E9E6',
    onSurface: '#191C1D',
    onSurfaceVariant: '#3F484A',
    outline: '#6F797A',
    outlineVariant: '#C8D3D0',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    section: 40,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    full: 9999,
  },
  typography: {
    displayLgMobile: {
      fontFamily: fontFamily.instrumentSansBold,
      fontSize: 32,
      lineHeight: 38,
      letterSpacing: -0.75,
    },
    headlineMd: {
      fontFamily: fontFamily.instrumentSansSemiBold,
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: -0.25,
    },
    titleMd: {
      fontFamily: fontFamily.instrumentSansSemiBold,
      fontSize: 18,
      lineHeight: 24,
      letterSpacing: -0.1,
    },
    bodyLg: {
      fontFamily: fontFamily.manropeMedium,
      fontSize: 16,
      lineHeight: 24,
      letterSpacing: 0,
    },
    bodyMd: {
      fontFamily: fontFamily.manropeMedium,
      fontSize: 14,
      lineHeight: 20,
      letterSpacing: 0,
    },
    labelLg: {
      fontFamily: fontFamily.manropeSemiBold,
      fontSize: 15,
      lineHeight: 20,
      letterSpacing: 0.1,
    },
    labelSm: {
      fontFamily: fontFamily.manropeSemiBold,
      fontSize: 12,
      lineHeight: 16,
      letterSpacing: 0.2,
    },
    monoSm: {
      fontFamily: fontFamily.redHatMonoMedium,
      fontSize: 12,
      lineHeight: 18,
      letterSpacing: 0,
    },
  },
};

export type ThemeType = typeof Theme;
