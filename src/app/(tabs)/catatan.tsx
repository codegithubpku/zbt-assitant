import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { AppText, Card, EmptyState, Field, GhostButton, PrimaryButton, Screen } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import type { NoteRow } from '@/lib/types';
import { useTheme } from '@/theme/ThemeProvider';

const MAX_LEN = 4000;

export default function CatatanScreen() {
  const { colors } = useTheme();
  const [notes, setNotes] = useState<NoteRow[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('notes')
      .select('id, content, created_at')
      .order('created_at', { ascending: false });
    if (!error && data) setNotes(data as NoteRow[]);
  }, []);

  // Muat ulang data setiap tab dibuka.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function add() {
    const content = text.trim();
    if (!content || busy) return;
    setBusy(true);
    setText('');
    try {
      await supabase.from('notes').insert({ content: content.slice(0, MAX_LEN) });
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    await supabase.from('notes').delete().eq('id', id);
    await load();
  }

  return (
    <Screen>
      <View style={styles.addRow}>
        <Field
          style={styles.input}
          placeholder="Tulis catatan baru..."
          value={text}
          onChangeText={setText}
          maxLength={MAX_LEN}
          multiline
          editable={!busy}
        />
        <PrimaryButton label="Tambah" onPress={add} loading={busy} style={styles.addBtn} />
      </View>

      <FlatList
        data={notes}
        keyExtractor={(n) => n.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<EmptyState text="Belum ada catatan." />}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <AppText style={styles.content}>{item.content}</AppText>
            <View style={styles.cardFooter}>
              <AppText muted style={styles.date}>
                {new Date(item.created_at).toLocaleString('id-ID')}
              </AppText>
              <GhostButton label="Hapus" danger onPress={() => remove(item.id)} style={styles.delBtn} />
            </View>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  addRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 12 },
  input: { flex: 1, maxHeight: 120 },
  addBtn: { paddingHorizontal: 16 },
  listContent: { gap: 10, paddingBottom: 24 },
  card: { gap: 10 },
  content: { fontSize: 16, lineHeight: 22 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  date: { fontSize: 12 },
  delBtn: { paddingVertical: 8, paddingHorizontal: 14 },
});
