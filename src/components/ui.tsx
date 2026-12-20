import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  type PressableProps,
  ScrollView,
  StyleSheet,
  Text,
  type TextProps,
  TextInput,
  type TextInputProps,
  View,
  type ViewProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/ThemeProvider';

/** Latar layar penuh dengan warna background tema. */
export function Screen({ children, scroll = false }: { children: React.ReactNode; scroll?: boolean }) {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={['top']}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, styles.padded]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function AppText({ style, muted, ...rest }: TextProps & { muted?: boolean }) {
  const { colors } = useTheme();
  return <Text {...rest} style={[{ color: muted ? colors.textMuted : colors.text }, style]} />;
}

export function Title({ style, ...rest }: TextProps) {
  const { colors } = useTheme();
  return <Text {...rest} style={[styles.title, { color: colors.accent }, style]} />;
}

export function Card({ style, ...rest }: ViewProps) {
  const { colors } = useTheme();
  return (
    <View
      {...rest}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, style]}
    />
  );
}

export function Field(props: TextInputProps) {
  const { colors } = useTheme();
  return (
    <TextInput
      placeholderTextColor={colors.textMuted}
      {...props}
      style={[
        styles.field,
        { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
        props.style,
      ]}
    />
  );
}

export function PrimaryButton({
  label,
  loading,
  disabled,
  style,
  ...rest
}: PressableProps & { label: string; loading?: boolean }) {
  const { colors } = useTheme();
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      {...rest}
      style={(state) => [
        styles.button,
        { backgroundColor: colors.accent, opacity: isDisabled ? 0.6 : state.pressed ? 0.85 : 1 },
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.onAccent} />
      ) : (
        <Text style={[styles.buttonLabel, { color: colors.onAccent }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function GhostButton({
  label,
  danger,
  style,
  ...rest
}: PressableProps & { label: string; danger?: boolean }) {
  const { colors } = useTheme();
  const tint = danger ? colors.danger : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      style={(state) => [
        styles.ghost,
        { borderColor: tint, opacity: state.pressed ? 0.7 : 1 },
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      <Text style={[styles.buttonLabel, { color: tint }]}>{label}</Text>
    </Pressable>
  );
}

export function LoadingView() {
  const { colors } = useTheme();
  return (
    <View style={[styles.flex, styles.center, { backgroundColor: colors.background }]}>
      <ActivityIndicator color={colors.accent} size="large" />
    </View>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <View style={[styles.center, styles.empty]}>
      <AppText muted style={styles.emptyText}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  padded: { flex: 1, padding: 16 },
  scrollContent: { padding: 16, gap: 12 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 8 },
  card: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
  },
  field: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  button: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  ghost: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLabel: { fontSize: 16, fontWeight: '600' },
  empty: { paddingVertical: 48 },
  emptyText: { fontSize: 15, textAlign: 'center' },
});
