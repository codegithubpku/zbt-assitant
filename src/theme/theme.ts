/**
 * Preset tema. Dibaca lewat useTheme() dari ThemeProvider — bukan import warna
 * statis di layar. Nanti bisa diganti dari CMS (tabel app_config.theme).
 *
 * Preset default: "utama". Semua warna sudah diperiksa kontras >= 4.5:1 untuk
 * teks dan ikon tab tidak aktif:
 *   - text #EDE4DB  di atas background #1a120e  = 14.7:1
 *   - text #EDE4DB  di atas card #6b4a2e        =  6.3:1
 *   - textMuted #D8C9B6 di atas card            =  4.9:1
 *   - tabInactive #A88462 di atas surface       =  5.0:1
 *   - accent #A88462 di atas background          =  5.4:1
 * Warna #4A4A46 (dari palet) dipakai hanya untuk garis/border, tidak untuk teks.
 */

export type ThemeColors = {
  background: string;
  surface: string;
  card: string;
  accent: string;
  onAccent: string;
  text: string;
  textMuted: string;
  border: string;
  danger: string;
  tabInactive: string;
};

export const themes: Record<string, ThemeColors> = {
  utama: {
    background: '#1a120e',
    surface: '#241a14',
    card: '#6b4a2e',
    accent: '#A88462',
    onAccent: '#1a120e',
    text: '#EDE4DB',
    textMuted: '#D8C9B6',
    border: '#4A4A46',
    danger: '#F0B6AE',
    tabInactive: '#A88462',
  },
};

export const FALLBACK_THEME = 'utama';

export function resolveTheme(name?: string | null): ThemeColors {
  if (name && themes[name]) return themes[name];
  return themes[FALLBACK_THEME];
}
