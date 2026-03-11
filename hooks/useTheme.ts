import { useColorScheme } from 'react-native';
import { Colors } from '../constants/theme';

export function useTheme() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const c = isDark ? Colors.dark : Colors.light;

  return {
    isDark,
    colors: {
      ...c,
      accent: Colors.accent,
      accentLight: Colors.accentLight,
      accentDark: Colors.accentDark,
      accentSoft: Colors.accentSoft,
      gradientStart: Colors.gradientStart,
      gradientMid: Colors.gradientMid,
      gradientEnd: Colors.gradientEnd,
      success: Colors.success,
      error: Colors.error,
    },
  };
}
