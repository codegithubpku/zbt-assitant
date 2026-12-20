import { Redirect } from 'expo-router';

import { useAuth } from '@/auth/AuthProvider';
import { LoadingView } from '@/components/ui';

/**
 * Route "/" hanya mengarahkan:
 *   - sudah login  -> tab Chat
 *   - belum login  -> layar login
 */
export default function Index() {
  const { session, loading } = useAuth();

  if (loading) return <LoadingView />;
  return <Redirect href={session ? '/chat' : '/login'} />;
}
