import React, { createContext, useContext, useMemo, useState, useCallback } from 'react';

import { FALLBACK_THEME, resolveTheme, themes, type ThemeColors } from '@/theme/theme';

type ThemeContextValue = {
  /** Warna preset aktif. */
  colors: ThemeColors;
  /** Nama preset aktif (mis. "utama"). */
  name: string;
  /** Ganti preset aktif (dipakai nanti saat tema datang dari CMS). */
  setThemeName: (name: string) => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({
  children,
  initialTheme = FALLBACK_THEME,
}: {
  children: React.ReactNode;
  initialTheme?: string;
}) {
  const [name, setName] = useState(initialTheme);

  const setThemeName = useCallback((next: string) => setName(next), []);

  const value = useMemo<ThemeContextValue>(() => {
    // resolveTheme() & effectiveName otomatis fallback ke "utama" bila tak dikenal.
    const effectiveName = themes[name] ? name : FALLBACK_THEME;
    return {
      colors: resolveTheme(name),
      name: effectiveName,
      setThemeName,
    };
  }, [name, setThemeName]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * Hook tema. Selalu aman dipanggil: kalau dipakai di luar ThemeProvider, tetap
 * mengembalikan preset "utama" sebagai fallback sehingga layar tidak crash.
 */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      colors: resolveTheme(FALLBACK_THEME),
      name: FALLBACK_THEME,
      setThemeName: () => {},
    };
  }
  return ctx;
}
