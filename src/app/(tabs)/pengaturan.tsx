import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { AppText, Field, GhostButton, PrimaryButton, Screen } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';

export default function PengaturanScreen() {
  const { colors } = useTheme();
  const { user, profile, updateProfile, signOut } = useAuth();
  const [assistantName, setAssistantName] = useState(profile.assistantName);
  const [userName, setUserName] = useState(profile.userName);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sinkronkan form saat profil dari metadata berubah.
  useEffect(() => {
    setAssistantName(profile.assistantName);
    setUserName(profile.userName);
  }, [profile.assistantName, profile.userName]);

  async function save() {
    setBusy(true);
    setSaved(false);
    setError(null);
    try {
      await updateProfile({ assistantName: assistantName.trim(), userName: userName.trim() });
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal menyimpan.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen scroll>
      <View style={styles.group}>
        <AppText muted style={styles.label}>
          Email
        </AppText>
        <AppText style={styles.value}>{user?.email ?? '-'}</AppText>
      </View>

      <View style={styles.group}>
        <AppText muted style={styles.label}>
          Nama asisten
        </AppText>
        <Field
          placeholder="mis. Aria"
          value={assistantName}
          onChangeText={setAssistantName}
          editable={!busy}
          maxLength={80}
        />
      </View>

      <View style={styles.group}>
        <AppText muted style={styles.label}>
          Nama kamu
        </AppText>
        <Field
          placeholder="mis. Sakti"
          value={userName}
          onChangeText={setUserName}
          editable={!busy}
          maxLength={80}
        />
      </View>

      {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
      {saved ? <AppText style={{ color: colors.accent }}>Tersimpan.</AppText> : null}

      <PrimaryButton label="Simpan" onPress={save} loading={busy} />
      <GhostButton label="Keluar" danger onPress={() => signOut()} style={styles.logout} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: 6 },
  label: { fontSize: 13 },
  value: { fontSize: 16 },
  logout: { marginTop: 8 },
});
