import { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';

import { useAuth } from '@/auth/AuthProvider';
import { AppText, EmptyState, Field, PrimaryButton, Screen } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import type { MessageRow } from '@/lib/types';
import { useTheme } from '@/theme/ThemeProvider';

const MAX_LEN = 4000;

export default function ChatScreen() {
  const { colors } = useTheme();
  const { profile } = useAuth();
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList<MessageRow>>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('messages')
      .select('id, role, content, created_at')
      .order('created_at', { ascending: true });
    if (!error && data) setMessages(data as MessageRow[]);
  }, []);

  // Muat ulang riwayat setiap tab dibuka.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function send() {
    const content = text.trim();
    if (!content || sending) return;
    setSending(true);
    setText('');
    try {
      // Pesan user (user_id terisi default auth.uid()).
      await supabase.from('messages').insert({ role: 'user', content: content.slice(0, MAX_LEN) });
      // Balasan dummy — otak AI disambung di prompt berikutnya.
      const nama = profile.assistantName || 'Asisten';
      const balasan = `Halo, aku ${nama}. Ini balasan sementara — otak AI akan disambungkan nanti.`;
      await supabase.from('messages').insert({ role: 'assistant', content: balasan });
      await load();
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
    } finally {
      setSending(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={<EmptyState text="Belum ada pesan. Mulai mengobrol di bawah." />}
          renderItem={({ item }) => {
            const mine = item.role === 'user';
            return (
              <View
                style={[
                  styles.bubble,
                  mine
                    ? { backgroundColor: colors.accent, alignSelf: 'flex-end' }
                    : {
                        backgroundColor: colors.card,
                        alignSelf: 'flex-start',
                        borderColor: colors.border,
                        borderWidth: StyleSheet.hairlineWidth,
                      },
                ]}
              >
                <AppText style={{ color: mine ? colors.onAccent : colors.text }}>
                  {item.content}
                </AppText>
              </View>
            );
          }}
        />

        <View style={[styles.inputRow, { borderTopColor: colors.border }]}>
          <Field
            style={styles.input}
            placeholder="Tulis pesan..."
            value={text}
            onChangeText={setText}
            maxLength={MAX_LEN}
            multiline
            editable={!sending}
          />
          <PrimaryButton label="Kirim" onPress={send} loading={sending} style={styles.sendBtn} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  listContent: { paddingVertical: 12, gap: 8, flexGrow: 1 },
  bubble: { maxWidth: '82%', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  input: { flex: 1, maxHeight: 120 },
  sendBtn: { paddingHorizontal: 18 },
});
