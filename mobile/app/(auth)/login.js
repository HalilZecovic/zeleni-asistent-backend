import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Field } from '../../src/components/ui';
import { useAuth } from '../../src/auth/AuthContext';
import { colors, spacing } from '../../src/theme';

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit() {
    setError('');
    setSaving(true);
    try {
      await login({ email: email.trim(), password });
      router.replace('/(tabs)');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.logo}><Text style={styles.logoText}>🌱</Text></View>
        <Text style={styles.eyebrow}>TVOJA MALA ZELENA OAZA</Text>
        <Text style={styles.title}>Dobro došao{"\n"}nazad.</Text>
        <Text style={styles.subtitle}>Nastavi brinuti o biljkama, korak po korak.</Text>
        {params.registered === '1' ? <Text style={styles.success}>Nalog je napravljen. Potvrdi email prije prijave.</Text> : null}
        <View style={styles.form}>
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="ime@email.com"
          />
          <Field
            label="Lozinka"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Unesi lozinku"
          />
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <Button title="Prijavi se" onPress={submit} loading={saving} />
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>Nemaš nalog?</Text>
          <Link href="/(auth)/register" style={styles.link}>Napravi nalog</Link>
        </View>
        <Text style={styles.apiHint}>API: {process.env.EXPO_PUBLIC_API_URL || 'lokalni server'}</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 28, paddingTop: 54, paddingBottom: 30 },
  logo: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenSoft, marginBottom: 24 },
  logoText: { fontSize: 28 },
  eyebrow: { color: colors.green, fontWeight: '800', letterSpacing: 1.7, fontSize: 10, marginBottom: 12 },
  title: { color: colors.ink, fontSize: 39, lineHeight: 44, fontWeight: '800', letterSpacing: -1 },
  subtitle: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 12, marginBottom: 28 },
  form: { gap: 17 },
  error: { color: colors.red, fontSize: 13, lineHeight: 19 },
  success: { color: colors.green, fontSize: 13, lineHeight: 19, marginBottom: 8 },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 24 },
  footerText: { color: colors.muted, fontSize: 14 },
  link: { color: colors.green, fontSize: 14, fontWeight: '800' },
  apiHint: { color: colors.muted, fontSize: 10, textAlign: 'center', marginTop: 28, opacity: 0.7 }
});
