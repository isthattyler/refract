import { useEffect } from 'react';
import { useAppStore } from '@/stores/app-store';
import { applyTheme } from '@/lib/theme';

export function useTheme() {
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  return { theme, setTheme };
}
