import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';

import { useAuth } from '@/auth/AuthProvider';
import { AppText, Field, GhostButton, PrimaryButton, Screen, Title } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';

type Mode = 'signin' | 'signup';

/** Ubah error Supabase jadi pesan Bahasa Indonesia yang jelas. */
function pesanError(e: unknown): string {
  const msg = (e instanceof Error ? e.message : String(e)).toLowerCase();
  if (msg.includes('invalid login credentials')) return 'Email atau kata sandi salah.';
  if (msg.includes('already registered') || msg.includes('already been registered'))
    return 'Email ini sudah terdaftar. Coba masuk.';
  if (msg.includes('password should be at least'))
    return 'Kata sandi minimal 6 karakter.';
  if (msg.includes('unable to validate email') || msg.includes('invalid format'))
    return 'Format email tidak valid.';
  if (msg.includes('email not confirmed'))
    return 'Email belum dikonfirmasi. Cek kotak masuk email kamu.';
  if (msg.includes('network')) return 'Gagal terhubung. Periksa koneksi internet.';
  return e instanceof Error ? e.message : 'Terjadi kesalahan. Coba lagi.';
}

export default function LoginScreen() {
  const { session, signIn, signUp } = useAuth();
  const { colors } = useTheme();
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  // Kalau sudah login, jangan tampilkan layar ini.
  if (session) return <Redirect href="/chat" />;

  async function onSubmit() {
    setError(null);
    setInfo(null);
    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signin') {
        await signIn(email, password);
        // onAuthStateChange akan memicu redirect ke tab.
      } else {
        const { needsConfirmation } = await signUp(email, password);
        if (needsConfirmation) {
          setInfo('Akun dibuat. Cek email kamu untuk konfirmasi, lalu masuk.');
          setMode('signin');
        }
      }
    } catch (e) {
      setError(pesanError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          <Title>{mode === 'signin' ? 'Masuk' : 'Daftar'}</Title>
          <AppText muted style={styles.subtitle}>
            {mode === 'signin'
              ? 'Masuk dengan email dan kata sandi.'
              : 'Buat akun baru dengan email dan kata sandi.'}
          </AppText>

          <View style={styles.form}>
            <Field
              placeholder="Email"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              inputMode="email"
              value={email}
              onChangeText={setEmail}
              editable={!busy}
            />
            <Field
              placeholder="Kata sandi"
              secureTextEntry
              autoCapitalize="none"
              value={password}
              onChangeText={setPassword}
              editable={!busy}
            />

            {error ? (
              <AppText style={[styles.msg, { color: colors.danger }]}>{error}</AppText>
            ) : null}
            {info ? (
              <AppText style={[styles.msg, { color: colors.accent }]}>{info}</AppText>
            ) : null}

            <PrimaryButton
              label={mode === 'signin' ? 'Masuk' : 'Daftar'}
              loading={busy}
              onPress={onSubmit}
            />
            <GhostButton
              label={mode === 'signin' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
              onPress={() => {
                setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
                setError(null);
                setInfo(null);
              }}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, justifyContent: 'center' },
  subtitle: { fontSize: 15, marginBottom: 24 },
  form: { gap: 12 },
  msg: { fontSize: 14 },
});
