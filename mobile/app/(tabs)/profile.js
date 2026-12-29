import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../src/auth/AuthContext';
import { Button, Card, ScreenTitle } from '../../src/components/ui';
import { colors, spacing } from '../../src/theme';

const infoRows = [
  ['🌿', 'Moja kolekcija', 'Biljke i njihovi podaci ostaju privatni.'],
  ['🔔', 'Lokalni podsjetnici', 'Obavještenja se zakazuju na ovom telefonu.'],
  ['✳', 'Zeleni savjetnik', 'AI koristi kontekst biljke za korisne savjete.']
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    setError('');
    try {
      await logout();
      router.replace('/(auth)/login');
    } catch (logoutError) {
      setError(logoutError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenTitle eyebrow="TVOJ NALOG" title="Profil" subtitle="Podešavanja tvoje zelene oaze." />
      <Card style={styles.profileCard}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{(user?.user_metadata?.full_name || user?.email || 'Z')[0].toUpperCase()}</Text></View>
        <View style={styles.identity}>
          <Text style={styles.name}>{user?.user_metadata?.full_name || 'Ljubitelj biljaka'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>
        <View style={styles.badge}><Text style={styles.badgeText}>ČLAN</Text></View>
      </Card>

      <Text style={styles.section}>O APLIKACIJI</Text>
      <View style={styles.features}>
        {infoRows.map(([icon, title, copy]) => (
          <Card key={title} style={styles.feature}>
            <View style={styles.featureIcon}><Text style={{ fontSize: 18 }}>{icon}</Text></View>
            <View style={styles.featureCopy}>
              <Text style={styles.featureTitle}>{title}</Text>
              <Text style={styles.featureDescription}>{copy}</Text>
            </View>
          </Card>
        ))}
      </View>

      <Card style={styles.privacy}>
        <Text style={styles.privacyTitle}>🔒  Tvoji podaci su privatni</Text>
        <Text style={styles.privacyCopy}>Sesija se čuva bezbjedno na uređaju. Baza dozvoljava pristup samo podacima tvog naloga.</Text>
      </Card>

      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      <Button title="Odjavi se" variant="secondary" onPress={signOut} loading={busy} style={styles.signOut} />
      <Text style={styles.version}>ZELENI ASISTENT  ·  VERZIJA 1.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { padding: spacing.lg, paddingTop: 25, paddingBottom: 35 },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15 },
  avatar: { width: 49, height: 49, borderRadius: 18, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.green, fontSize: 19, fontWeight: '900' },
  identity: { flex: 1, gap: 4 },
  name: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  email: { color: colors.muted, fontSize: 11 },
  badge: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: 12, backgroundColor: colors.greenSoft },
  badgeText: { color: colors.green, fontSize: 8, letterSpacing: 0.8, fontWeight: '900' },
  section: { color: colors.muted, fontSize: 10, letterSpacing: 1.2, fontWeight: '900', marginTop: 26, marginBottom: 11 },
  features: { gap: 9 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  featureIcon: { width: 41, height: 41, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenSoft },
  featureCopy: { flex: 1, gap: 4 },
  featureTitle: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  featureDescription: { color: colors.muted, fontSize: 10, lineHeight: 15 },
  privacy: { marginTop: 18, gap: 8, backgroundColor: '#EFF1E7' },
  privacyTitle: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  privacyCopy: { color: colors.muted, fontSize: 10, lineHeight: 16 },
  error: { color: colors.red, fontSize: 12, marginTop: 15 },
  signOut: { marginTop: 19 },
  version: { color: colors.muted, fontSize: 9, textAlign: 'center', letterSpacing: 1, fontWeight: '800', marginTop: 24 }
});
