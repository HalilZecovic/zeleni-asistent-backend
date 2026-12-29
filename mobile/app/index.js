import { Redirect } from 'expo-router';
import { useAuth } from '../src/auth/AuthContext';

export default function Index() {
  const { isSignedIn, loading } = useAuth();
  if (loading) return null;
  return <Redirect href={isSignedIn ? '/(tabs)' : '/(auth)/login'} />;
}
