import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';

import { AppText, Card, EmptyState, Field, GhostButton, PrimaryButton, Screen } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import type { ReminderRow } from '@/lib/types';
import { useTheme } from '@/theme/ThemeProvider';

const MAX_TITLE = 200;

type QuickKind = '1jam' | 'besok' | 'minggu';

const QUICK: { kind: QuickKind; label: string }[] = [
  { kind: '1jam', label: '1 jam lagi' },
  { kind: 'besok', label: 'Besok 09.00' },
  { kind: 'minggu', label: 'Minggu depan 09.00' },
];

function hitungWaktu(kind: QuickKind): Date {
  const d = new Date();
  if (kind === '1jam') {
    d.setHours(d.getHours() + 1);
  } else if (kind === 'besok') {
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
  } else {
    d.setDate(d.getDate() + 7);
    d.setHours(9, 0, 0, 0);
  }
  return d;
}

export default function PengingatScreen() {
  const { colors } = useTheme();
  const [reminders, setReminders] = useState<ReminderRow[]>([]);
  const [title, setTitle] = useState('');
  const [quick, setQuick] = useState<QuickKind>('1jam');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('reminders')
      .select('id, title, remind_at, done, created_at')
      .order('created_at', { ascending: false });
    if (!error && data) setReminders(data as ReminderRow[]);
  }, []);

  // Muat ulang data setiap tab dibuka.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function add() {
    const t = title.trim();
    if (!t || busy) return;
    setBusy(true);
    setTitle('');
    try {
      await supabase.from('reminders').insert({
        title: t.slice(0, MAX_TITLE),
        remind_at: hitungWaktu(quick).toISOString(),
      });
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function toggle(item: ReminderRow) {
    await supabase.from('reminders').update({ done: !item.done }).eq('id', item.id);
    await load();
  }

  async function remove(id: string) {
    await supabase.from('reminders').delete().eq('id', id);
    await load();
  }

  return (
    <Screen>
      <Field
        placeholder="Judul pengingat..."
        value={title}
        onChangeText={setTitle}
        maxLength={MAX_TITLE}
        editable={!busy}
      />

      <View style={styles.chips}>
        {QUICK.map((q) => {
          const active = q.kind === quick;
          return (
            <Pressable
              key={q.kind}
              onPress={() => setQuick(q.kind)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.accent : colors.surface,
                  borderColor: active ? colors.accent : colors.border,
                },
              ]}
            >
              <AppText style={{ color: active ? colors.onAccent : colors.text }}>{q.label}</AppText>
            </Pressable>
          );
        })}
      </View>

      <PrimaryButton label="Tambah pengingat" onPress={add} loading={busy} style={styles.addBtn} />

      <FlatList
        data={reminders}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<EmptyState text="Belum ada pengingat." />}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <Pressable style={styles.checkRow} onPress={() => toggle(item)}>
              <Ionicons
                name={item.done ? 'checkbox' : 'square-outline'}
                size={24}
                color={item.done ? colors.accent : colors.text}
              />
              <View style={styles.cardText}>
                <AppText
                  style={[
                    styles.title,
                    item.done && { textDecorationLine: 'line-through', color: colors.textMuted },
                  ]}
                >
                  {item.title}
                </AppText>
                {item.remind_at ? (
                  <AppText muted style={styles.date}>
                    {new Date(item.remind_at).toLocaleString('id-ID', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </AppText>
                ) : null}
              </View>
            </Pressable>
            <GhostButton label="Hapus" danger onPress={() => remove(item.id)} style={styles.delBtn} />
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: { borderRadius: 999, borderWidth: 1, paddingVertical: 8, paddingHorizontal: 14 },
  addBtn: { marginTop: 12 },
  listContent: { gap: 10, paddingVertical: 16 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardText: { flex: 1, gap: 4 },
  title: { fontSize: 16 },
  date: { fontSize: 12 },
  delBtn: { paddingVertical: 8, paddingHorizontal: 14 },
});
