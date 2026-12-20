# CLAUDE.md — Aturan Proyek

Aturan wajib saat bekerja di repo ini. Patuhi tanpa kecuali.

## 1. Database hanya lewat MCP `supabase-vibe`
- Semua akses & perubahan database **hanya** melalui MCP server `supabase-vibe`.
- **Jangan** memakai server Supabase lain (mis. `supabase`, `claude_ai_Supabase`) atau CLI/REST manual untuk mengubah skema.
- Tunjukkan SQL lebih dulu dan tunggu persetujuan sebelum menjalankan migrasi. Setelah dijalankan, simpan juga sebagai file di `supabase/migrations/`.

## 2. Hanya library yang jalan di Expo Go
- Pasang paket **hanya** dengan `npx expo install`.
- Jangan memasang library yang butuh native build / config plugin yang tidak didukung Expo Go.

## 3. Ubah file yang ada
- Perbaiki/ubah file yang sudah ada. **Jangan** membuat versi kedua (mis. `Component2`, `screen-new`, `.v2`, salinan).

## 4. Peringatan restart
- Jika suatu perubahan menyentuh `.env`, `app.json`, **atau** memasang/menghapus paket, **tutup jawaban** dengan baris persis:

> ⚠️ RESTART EXPO: Ctrl+C lalu npx expo start

## Konteks teknis
- Routing: Expo Router dengan folder `src/app`. Route `/` (`src/app/index`) hanya mengarahkan: sudah login → tab Chat; belum login → layar login.
- Tema: dibaca lewat `useTheme()` dari `ThemeProvider`, bukan import warna statis. Preset default: `utama`.
- Kunci env: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_KEY` (publishable key, **bukan** service_role).
- Sesi auth disimpan via `expo-sqlite` (`expo-sqlite/kv-store`).
