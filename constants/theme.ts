export const Colors = {
  // Brand
  accent: '#7c3aed',
  accentLight: '#a855f7',
  accentDark: '#5b21b6',
  accentSoft: 'rgba(124, 58, 237, 0.12)',

  // Gradient stops
  gradientStart: '#7c3aed',
  gradientMid: '#c026d3',
  gradientEnd: '#ec4899',

  // Status
  success: '#16a34a',
  successBg: '#dcfce7',
  successText: '#15803d',
  warning: '#d97706',
  warningBg: '#fef3c7',
  warningText: '#92400e',
  info: '#2563eb',
  infoBg: '#dbeafe',
  infoText: '#1e40af',
  error: '#dc2626',

  // Dark theme
  dark: {
    bg: '#0f0a1e',
    surface: '#1a1428',
    surface2: '#241d35',
    border: '#2d2545',
    text: '#f0ecfa',
    textMuted: '#7c6fa0',
    textSubtle: '#4a4060',
  },

  // Light theme
  light: {
    bg: '#fafaf9',
    surface: '#ffffff',
    surface2: '#f3f0fa',
    border: '#e8e0f5',
    text: '#1a1028',
    textMuted: '#6b5f8a',
    textSubtle: '#c4b8e0',
  },
};

export const Fonts = {
  display: 'Georgia',       // fallback — replace with loaded custom font
  body: 'System',
  mono: 'Courier New',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const GENRES = [
  'Folk', 'Indie Pop', 'Blues Rock', 'Acoustic',
  'Country', 'R&B', 'Jazz', 'Hip-Hop', 'Pop', 'Rock',
];

export const MUSICAL_KEYS = [
  'C Major', 'G Major', 'D Major', 'A Major', 'E Major',
  'F Major', 'Bb Major', 'Eb Major',
  'A Minor', 'E Minor', 'D Minor', 'B Minor', 'F# Minor',
];

export const STATUS_META = {
  complete: { label: 'Complete', bg: '#dcfce7', text: '#15803d' },
  draft:    { label: 'Draft',    bg: '#fef3c7', text: '#92400e' },
  idea:     { label: 'Idea',     bg: '#dbeafe', text: '#1e40af' },
} as const;
