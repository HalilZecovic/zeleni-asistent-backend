import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../src/auth/AuthContext';
import { Card, ScreenTitle, SectionTitle } from '../../src/components/ui';
import { speciesName } from '../../src/utils/plants';
import { colors, spacing } from '../../src/theme';

export default function HomeScreen() {
  const router = useRouter();
  const { user, request } = useAuth();
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadPlants = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      setPlants(await request('/plants'));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [request]);

  useFocusEffect(useCallback(() => {
    loadPlants();
  }, [loadPlants]));

  const firstName = user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'Prijatelju';

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadPlants(true)} tintColor={colors.green} />}
    >
      <View style={styles.topline}>
        <View>
          <Text style={styles.brand}>ZELENI ASISTENT</Text>
          <Text style={styles.greeting}>Zdravo, {firstName} 🌿</Text>
        </View>
        <View style={styles.avatar}><Text style={styles.avatarText}>{firstName[0]?.toUpperCase()}</Text></View>
      </View>

      <View style={styles.hero}>
        <View style={styles.heroLeaf}><Text style={styles.heroEmoji}>🌱</Text></View>
        <Text style={styles.heroEyebrow}>MALI KORACI, ZDRAVE BILJKE</Text>
        <Text style={styles.heroTitle}>Briga o biljkama,{"\n"}bez nagađanja.</Text>
        <Text style={styles.heroCopy}>Prati njegu i pitaj svog zelenog savjetnika.</Text>
        <Pressable onPress={() => router.push('/(tabs)/assistant')} style={styles.heroButton}>
          <Text style={styles.heroButtonText}>Pitaj AI savjetnika  →</Text>
        </Pressable>
      </View>

      <View style={styles.stats}>
        <Card style={styles.statCard}>
          <Text style={styles.statIcon}>🪴</Text>
          <Text style={styles.statNumber}>{loading ? '—' : plants.length}</Text>
          <Text style={styles.statLabel}>moje biljke</Text>
        </Card>
        <Pressable style={[styles.statCard, styles.reminderCard]} onPress={() => router.push('/(tabs)/plants')}>
          <Text style={styles.statIcon}>💧</Text>
          <Text style={styles.reminderTitle}>Njega počinje</Text>
          <Text style={styles.statLabel}>dodaj biljku i bilježi njegu</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <SectionTitle title="Moja zelena ekipa" action="Sve biljke" onAction={() => router.push('/(tabs)/plants')} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {loading ? (
          <ActivityIndicator color={colors.green} style={styles.loader} />
        ) : plants.length ? (
          <FlatList
            data={plants.slice(0, 3)}
            scrollEnabled={false}
            keyExtractor={(item) => item.id}
            ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
            renderItem={({ item, index }) => (
              <Pressable onPress={() => router.push(`/plants/${item.id}`)}>
                <Card style={styles.plantRow}>
                  <View style={[styles.plantIcon, index % 2 ? styles.iconWarm : styles.iconGreen]}>
                    <Text style={styles.plantEmoji}>{index % 2 ? '🌿' : '🪴'}</Text>
                  </View>
                  <View style={styles.plantCopy}>
                    <Text style={styles.plantName}>{item.nickname}</Text>
                    <Text style={styles.plantSpecies}>{speciesName(item)}</Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </Card>
              </Pressable>
            )}
          />
        ) : (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🌱</Text>
            <Text style={styles.emptyTitle}>Tvoja bašta počinje ovdje</Text>
            <Text style={styles.emptyCopy}>Dodaj prvu biljku i vodi njenu njegu na jednom mjestu.</Text>
            <Pressable onPress={() => router.push('/(tabs)/plants')}><Text style={styles.emptyLink}>Dodaj biljku  →</Text></Pressable>
          </Card>
        )}
      </View>
      <Text style={styles.footer}>Rasti svojim tempom. 🌿</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { padding: spacing.lg, paddingTop: 22, paddingBottom: 30 },
  topline: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  brand: { color: colors.green, fontWeight: '900', letterSpacing: 1.7, fontSize: 10, marginBottom: 7 },
  greeting: { color: colors.ink, fontWeight: '800', fontSize: 23, letterSpacing: -0.5 },
  avatar: { height: 43, width: 43, borderRadius: 16, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.green, fontSize: 17, fontWeight: '800' },
  hero: { padding: 22, minHeight: 250, borderRadius: 26, backgroundColor: colors.greenDeep, overflow: 'hidden', justifyContent: 'center' },
  heroLeaf: { position: 'absolute', right: 12, top: 6, width: 112, height: 112, borderRadius: 60, backgroundColor: '#ffffff12', alignItems: 'center', justifyContent: 'center' },
  heroEmoji: { fontSize: 57 },
  heroEyebrow: { color: '#D6E4C8', fontWeight: '800', letterSpacing: 1.1, fontSize: 9, marginBottom: 10 },
  heroTitle: { color: colors.paper, fontSize: 28, lineHeight: 33, fontWeight: '800', letterSpacing: -0.7 },
  heroCopy: { color: '#D3DFD1', fontSize: 12, lineHeight: 18, marginTop: 8, maxWidth: 235 },
  heroButton: { alignSelf: 'flex-start', marginTop: 18, backgroundColor: '#F1F3E8', borderRadius: 13, paddingHorizontal: 15, paddingVertical: 11 },
  heroButtonText: { color: colors.greenDeep, fontSize: 12, fontWeight: '800' },
  stats: { flexDirection: 'row', gap: 11, marginTop: 14 },
  statCard: { flex: 1, minHeight: 112, padding: 15, justifyContent: 'center' },
  statIcon: { fontSize: 19, marginBottom: 4 },
  statNumber: { color: colors.ink, fontSize: 24, fontWeight: '800' },
  statLabel: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 2 },
  reminderCard: { backgroundColor: '#EEEFE2', borderColor: '#E4E6D8' },
  reminderTitle: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  section: { marginTop: 27 },
  plantRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  plantIcon: { width: 47, height: 47, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  iconGreen: { backgroundColor: colors.greenSoft },
  iconWarm: { backgroundColor: colors.orangeSoft },
  plantEmoji: { fontSize: 23 },
  plantCopy: { flex: 1 },
  plantName: { color: colors.ink, fontWeight: '800', fontSize: 14 },
  plantSpecies: { color: colors.muted, fontSize: 11, marginTop: 4 },
  chevron: { color: colors.muted, fontSize: 26, paddingHorizontal: 4 },
  emptyCard: { alignItems: 'flex-start', gap: 7, padding: 19, backgroundColor: '#FAFAF5' },
  emptyEmoji: { fontSize: 24 },
  emptyTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  emptyCopy: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  emptyLink: { color: colors.green, fontSize: 12, fontWeight: '800', marginTop: 5 },
  error: { color: colors.red, marginBottom: 10, fontSize: 13 },
  loader: { paddingVertical: 30 },
  footer: { color: colors.muted, textAlign: 'center', fontSize: 11, marginTop: 25 }
});
