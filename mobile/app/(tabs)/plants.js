import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../src/auth/AuthContext';
import PlantForm from '../../src/components/PlantForm';
import { Button, Card, Field, ScreenTitle } from '../../src/components/ui';
import { colors, spacing } from '../../src/theme';
import { filterPlants, speciesName } from '../../src/utils/plants';

export default function PlantsScreen() {
  const router = useRouter();
  const { request } = useAuth();
  const [plants, setPlants] = useState([]);
  const [species, setSpecies] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const filteredPlants = useMemo(() => filterPlants(plants, query), [plants, query]);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const [plantRows, speciesRows] = await Promise.all([
        request('/plants'),
        request('/plants/species')
      ]);
      setPlants(plantRows);
      setSpecies(speciesRows);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [request]);

  useFocusEffect(useCallback(() => {
    load();
  }, [load]));

  async function addPlant(input) {
    setSaving(true);
    setError('');
    try {
      const plant = await request('/plants', { method: 'POST', body: input });
      setPlants((current) => [plant, ...current]);
      setShowForm(false);
      router.push(`/plants/${plant.id}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  function renderPlant({ item, index }) {
    return (
      <Pressable onPress={() => router.push(`/plants/${item.id}`)}>
        <Card style={styles.plantCard}>
          <View style={[styles.plantArt, index % 2 ? styles.artWarm : styles.artGreen]}>
            <Text style={styles.plantEmoji}>{index % 2 ? '🌿' : '🪴'}</Text>
            <Text style={styles.plantInitial}>{item.nickname?.slice(0, 1)?.toUpperCase()}</Text>
          </View>
          <View style={styles.plantInfo}>
            <Text style={styles.plantName}>{item.nickname}</Text>
            <Text style={styles.species}>{speciesName(item)}</Text>
            {item.location ? <Text style={styles.location}>⌖  {item.location}</Text> : null}
          </View>
          <Text style={styles.chevron}>›</Text>
        </Card>
      </Pressable>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={filteredPlants}
        keyExtractor={(item) => item.id}
        renderItem={renderPlant}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ height: 11 }} />}
        ListHeaderComponent={
          <>
            <ScreenTitle eyebrow="TVOJA KOLEKCIJA" title="Moje biljke" subtitle={`${plants.length} biljaka u tvojoj maloj oazi`} />
            <Field
              value={query}
              onChangeText={setQuery}
              placeholder="Traži biljku ili lokaciju..."
              returnKeyType="search"
              inputStyle={styles.search}
            />
            <View style={styles.actions}>
              <Button title="+  Dodaj biljku" onPress={() => setShowForm(true)} style={styles.addButton} />
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Text style={styles.count}>{loading ? 'Učitavanje...' : `${filteredPlants.length} REZULTATA`}</Text>
          </>
        }
        ListEmptyComponent={!loading ? (
          <Card style={styles.empty}>
            <Text style={styles.emptyEmoji}>🌱</Text>
            <Text style={styles.emptyTitle}>{query ? 'Nema rezultata' : 'Još nema biljaka'}</Text>
            <Text style={styles.emptyCopy}>{query ? 'Probaj drugu riječ za pretragu.' : 'Dodaj prvu biljku da započneš dnevnik njege.'}</Text>
          </Card>
        ) : <ActivityIndicator color={colors.green} style={{ padding: 35 }} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.green} />}
      />

      <Modal visible={showForm} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowForm(false)}>
        <View style={styles.modal}>
          <View style={styles.modalTop}>
            <Text style={styles.modalTitle}>Dodaj biljku</Text>
            <Pressable onPress={() => setShowForm(false)}><Text style={styles.close}>Zatvori</Text></Pressable>
          </View>
          <PlantForm species={species} onSubmit={addPlant} onCancel={() => setShowForm(false)} saving={saving} />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  listContent: { padding: spacing.lg, paddingTop: 25, paddingBottom: 30, flexGrow: 1 },
  search: { backgroundColor: colors.paper },
  actions: { flexDirection: 'row', marginTop: 14, marginBottom: 10 },
  addButton: { flex: 1 },
  count: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginTop: 16, marginBottom: 11 },
  plantCard: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 11 },
  plantArt: { width: 68, height: 75, borderRadius: 17, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  artGreen: { backgroundColor: colors.greenSoft },
  artWarm: { backgroundColor: colors.orangeSoft },
  plantEmoji: { fontSize: 32 },
  plantInitial: { position: 'absolute', top: 7, left: 9, color: colors.green, fontSize: 9, fontWeight: '900' },
  plantInfo: { flex: 1, gap: 4 },
  plantName: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  species: { color: colors.muted, fontSize: 12 },
  location: { color: colors.green, fontSize: 10, marginTop: 2 },
  chevron: { color: colors.muted, fontSize: 27, paddingHorizontal: 4 },
  empty: { alignItems: 'center', padding: 25, marginTop: 10 },
  emptyEmoji: { fontSize: 34, marginBottom: 9 },
  emptyTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  emptyCopy: { color: colors.muted, fontSize: 12, textAlign: 'center', lineHeight: 18, marginTop: 6 },
  error: { color: colors.red, fontSize: 12, marginTop: 7 },
  modal: { flex: 1, backgroundColor: colors.cream, padding: spacing.lg, paddingTop: 25 },
  modalTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { color: colors.ink, fontWeight: '800', fontSize: 22 },
  close: { color: colors.green, fontWeight: '700', fontSize: 13 }
});
