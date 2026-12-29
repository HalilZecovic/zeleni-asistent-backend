import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Field } from '../../src/components/ui';
import { useAuth } from '../../src/auth/AuthContext';
import { colors, spacing } from '../../src/theme';

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit() {
    setError('');
    setSaving(true);
    try {
      const result = await register({ full_name: name.trim(), email: email.trim(), password });
      if (result.confirmed) {
        router.replace('/(tabs)');
      } else {
        router.replace({ pathname: '/(auth)/login', params: { registered: '1' } });
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.back} onPress={() => router.back()}>‹  Nazad</Text>
        <View style={styles.logo}><Text style={styles.logoText}>🌿</Text></View>
        <Text style={styles.eyebrow}>POČNI SVOJU BAŠTU</Text>
        <Text style={styles.title}>Napravi nalog.</Text>
        <Text style={styles.subtitle}>Tvoje biljke i bilješke biće sačuvane na jednom mjestu.</Text>
        <View style={styles.form}>
          <Field label="Ime i prezime" value={name} onChangeText={setName} placeholder="Ime Prezime" />
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="ime@email.com" />
          <Field label="Lozinka (najmanje 8 znakova)" value={password} onChangeText={setPassword} secureTextEntry placeholder="Izaberi lozinku" />
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <Button title="Napravi nalog" onPress={submit} loading={saving} />
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>Već imaš nalog?</Text>
          <Link href="/(auth)/login" style={styles.link}>Prijavi se</Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, padding: 28, paddingTop: 25, paddingBottom: 32 },
  back: { color: colors.green, fontWeight: '700', fontSize: 15, marginBottom: 28 },
  logo: { width: 54, height: 54, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenSoft, marginBottom: 20 },
  logoText: { fontSize: 26 },
  eyebrow: { color: colors.green, fontWeight: '800', letterSpacing: 1.6, fontSize: 10, marginBottom: 11 },
  title: { color: colors.ink, fontSize: 34, fontWeight: '800', letterSpacing: -0.8 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 9, marginBottom: 25 },
  form: { gap: 15 },
  error: { color: colors.red, fontSize: 13, lineHeight: 19 },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 23 },
  footerText: { color: colors.muted, fontSize: 14 },
  link: { color: colors.green, fontSize: 14, fontWeight: '800' }
});
