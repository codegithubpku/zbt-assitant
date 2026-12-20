import 'react-native-url-polyfill/auto';

import { AppState, Platform } from 'react-native';
import { createClient, processLock } from '@supabase/supabase-js';
// Sesi auth disimpan lewat expo-sqlite (API key-value kompatibel AsyncStorage).
import Storage from 'expo-sqlite/kv-store';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL as string | undefined;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY as string | undefined;

if (!supabaseUrl || !supabaseKey) {
  // Jangan crash saat env belum diisi — beri petunjuk yang jelas.
  console.warn(
    '[supabase] EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_KEY belum diisi. ' +
      'Isi .env lalu restart Expo (Ctrl+C lalu npx expo start).',
  );
}

export const supabase = createClient(supabaseUrl ?? '', supabaseKey ?? '', {
  auth: {
    // Di web pakai localStorage bawaan; di native simpan via expo-sqlite.
    ...(Platform.OS !== 'web' ? { storage: Storage } : {}),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    lock: processLock,
  },
});

// Refresh sesi otomatis saat app di foreground, berhenti saat background.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
