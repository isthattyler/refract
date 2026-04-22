import { useEffect } from 'react';
import { useAppStore } from '@/stores/app-store';
import { applyTheme } from '@/lib/theme';

export function useTheme() {
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const handleSystemChange = (e: MediaQueryListEvent) => {
      if (useAppStore.getState().theme === 'system') {
        applyTheme('system');
      }
    };

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', handleSystemChange);

    return () => {
      mediaQuery.removeEventListener('change', handleSystemChange);
    };
  }, []);

  return { theme, setTheme };
}
