import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';

import { useAuth } from '@/auth/AuthProvider';
import { LoadingView } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';

export default function TabsLayout() {
  const { session, loading } = useAuth();
  const { colors } = useTheme();

  if (loading) return <LoadingView />;
  // Belum login tidak boleh masuk tab.
  if (!session) return <Redirect href="/login" />;

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { color: colors.text },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      }}
    >
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Chat',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubble-ellipses-outline" color={color as string} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="catatan"
        options={{
          title: 'Catatan',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="document-text-outline" color={color as string} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="pengingat"
        options={{
          title: 'Pengingat',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="alarm-outline" color={color as string} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="pengaturan"
        options={{
          title: 'Pengaturan',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" color={color as string} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
