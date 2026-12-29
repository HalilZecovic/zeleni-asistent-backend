import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { useAuth } from '../../src/auth/AuthContext';
import PlantForm from '../../src/components/PlantForm';
import { Button, Card, Chip, Field, SectionTitle } from '../../src/components/ui';
import { scheduleWateringReminder } from '../../src/notifications/careReminders';
import { colors, spacing } from '../../src/theme';
import { lightLabel, speciesName } from '../../src/utils/plants';

const EVENT_TYPES = [
  { value: 'watering', label: 'Zalivanje', emoji: '💧' },
  { value: 'fertilizing', label: 'Đubrenje', emoji: '🌿' },
  { value: 'pruning', label: 'Orezivanje', emoji: '✂️' },
  { value: 'repotting', label: 'Presađivanje', emoji: '🪴' },
  { value: 'observation', label: 'Zapažanje', emoji: '📝' }
];

export default function PlantDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { request } = useAuth();
  const [plant, setPlant] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [addingEvent, setAddingEvent] = useState(false);
  const [eventType, setEventType] = useState('watering');
  const [eventNotes, setEventNotes] = useState('');
  const [reminderDays, setReminderDays] = useState('3');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [plantData, careEvents] = await Promise.all([
        request(`/plants/${id}`),
        request(`/plants/${id}/care-events`)
      ]);
      setPlant(plantData);
      setEvents(careEvents);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [id, request]);

  useEffect(() => { load(); }, [load]);

  async function savePlant(input) {
    setSaving(true);
    setError('');
    try {
      const updated = await request(`/plants/${id}`, { method: 'PATCH', body: input });
      setPlant(updated);
      setEditing(false);
      setMessage('Izmjene su sačuvane.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveEvent() {
    setSaving(true);
    setError('');
    try {
      const event = await request(`/plants/${id}/care-events`, {
        method: 'POST',
        body: { event_type: eventType, notes: eventNotes.trim() || null }
      });
      setEvents((current) => [event, ...current]);
      setEventNotes('');
      setAddingEvent(false);
      setMessage('Njega je dodata u dnevnik.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function removePlant() {
    const confirmed = await new Promise((resolve) => {
      Alert.alert('Obrisati biljku?', 'Njena istorija njege biće obrisana.', [
        { text: 'Odustani', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Obriši', style: 'destructive', onPress: () => resolve(true) }
      ]);
    });
    if (!confirmed) return;
    try {
      await request(`/plants/${id}`, { method: 'DELETE' });
      router.back();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function setReminder() {
    const days = Number(reminderDays);
    if (!Number.isInteger(days) || days < 1 || days > 30) {
      setError('Izaberi broj dana od 1 do 30.');
      return;
    }
    setError('');
    try {
      const when = await scheduleWateringReminder({ ...plant, reminderDays: days });
      setMessage(`Podsjetnik je podešen za ${when.toLocaleDateString()}.`);
    } catch (reminderError) {
      setError(reminderError.message);
    }
  }

  if (loading) {
    return <View style={styles.center}><ActivityIndicator color={colors.green} size="large" /></View>;
  }

  if (!plant) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error || 'Biljka nije pronađena.'}</Text>
        <Button title="Nazad" onPress={() => router.back()} style={styles.backButton} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>‹  Moje biljke</Text></Pressable>
      <View style={styles.hero}>
        <Text style={styles.heroEmoji}>🪴</Text>
        <Text style={styles.eyebrow}>MOJ ZELENI KUTAK</Text>
        <Text style={styles.title}>{plant.nickname}</Text>
        <Text style={styles.species}>{speciesName(plant)}</Text>
      </View>

      {message ? <Text style={styles.success}>{message}</Text> : null}
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}

      <Card style={styles.infoCard}>
        <View style={styles.infoRow}>
          <View style={styles.infoIcon}><Text>☀️</Text></View>
          <View style={styles.infoCopy}>
            <Text style={styles.infoLabel}>SVJETLOST</Text>
            <Text style={styles.infoValue}>{lightLabel(plant.light_level)}</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <View style={[styles.infoIcon, styles.locationIcon]}><Text>⌖</Text></View>
          <View style={styles.infoCopy}>
            <Text style={styles.infoLabel}>LOKACIJA</Text>
            <Text style={styles.infoValue}>{plant.location || 'Nije navedena'}</Text>
          </View>
        </View>
        {plant.notes ? (
          <>
            <View style={styles.divider} />
            <Text style={styles.notes}>{plant.notes}</Text>
          </>
        ) : null}
        <Button title="Uredi biljku" variant="secondary" onPress={() => setEditing(true)} style={styles.editButton} />
      </Card>

      <View style={styles.section}>
        <SectionTitle title="Dnevnik njege" action="+ Zabilježi" onAction={() => setAddingEvent(true)} />
        {events.length ? events.map((event) => {
          const item = EVENT_TYPES.find((type) => type.value === event.event_type);
          return (
            <Card key={event.id} style={styles.eventCard}>
              <View style={styles.eventIcon}><Text>{item?.emoji || '🌱'}</Text></View>
              <View style={styles.eventInfo}>
                <Text style={styles.eventTitle}>{item?.label || event.event_type}</Text>
                <Text style={styles.eventDate}>{new Date(event.occurred_at).toLocaleString()}</Text>
                {event.notes ? <Text style={styles.eventNotes}>{event.notes}</Text> : null}
              </View>
            </Card>
          );
        }) : (
          <Card style={styles.empty}>
            <Text style={styles.emptyEmoji}>💧</Text>
            <Text style={styles.emptyTitle}>Još nema zapisa</Text>
            <Text style={styles.emptyCopy}>Zabilježi zalivanje ili drugi događaj njege.</Text>
          </Card>
        )}
      </View>

      <Card style={styles.reminderCard}>
        <Text style={styles.reminderEmoji}>🔔</Text>
        <Text style={styles.reminderTitle}>Podsjetnik za njegu</Text>
        <Text style={styles.reminderCopy}>Telefon će ti poslati lokalno obavještenje ujutro.</Text>
        <Field
          label="Podsjeti me za koliko dana"
          value={reminderDays}
          onChangeText={setReminderDays}
          keyboardType="number-pad"
          maxLength={2}
        />
        <Button title="Podesi podsjetnik" onPress={setReminder} style={styles.reminderButton} />
      </Card>

      <Pressable onPress={removePlant} style={styles.deleteButton}>
        <Text style={styles.deleteText}>Obriši biljku</Text>
      </Pressable>

      <Modal visible={editing} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setEditing(false)}>
        <View style={styles.modal}>
          <View style={styles.modalTop}>
            <Text style={styles.modalTitle}>Uredi biljku</Text>
            <Pressable onPress={() => setEditing(false)}><Text style={styles.close}>Zatvori</Text></Pressable>
          </View>
          <PlantForm
            species={[]}
            initialPlant={plant}
            onSubmit={savePlant}
            onCancel={() => setEditing(false)}
            saving={saving}
          />
        </View>
      </Modal>

      <Modal visible={addingEvent} animationType="slide" transparent onRequestClose={() => setAddingEvent(false)}>
        <View style={styles.modalShade}>
          <View style={styles.eventModal}>
            <View style={styles.modalTop}>
              <Text style={styles.modalTitle}>Zabilježi njegu</Text>
              <Pressable onPress={() => setAddingEvent(false)}><Text style={styles.close}>Zatvori</Text></Pressable>
            </View>
            <View style={styles.chips}>
              {EVENT_TYPES.map((item) => (
                <Chip
                  key={item.value}
                  label={`${item.emoji} ${item.label}`}
                  selected={eventType === item.value}
                  onPress={() => setEventType(item.value)}
                />
              ))}
            </View>
            <Field label="Bilješka (neobavezno)" value={eventNotes} onChangeText={setEventNotes} placeholder="Šta si primijetio/la?" multiline />
            <Button title="Sačuvaj zapis" onPress={saveEvent} loading={saving} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { padding: spacing.lg, paddingTop: 16, paddingBottom: 36 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, backgroundColor: colors.cream, padding: 25 },
  back: { marginBottom: 15 },
  backText: { color: colors.green, fontWeight: '700', fontSize: 14 },
  hero: { borderRadius: 25, backgroundColor: colors.greenDeep, padding: 22, minHeight: 180, justifyContent: 'flex-end', overflow: 'hidden' },
  heroEmoji: { position: 'absolute', right: 17, top: 17, fontSize: 68 },
  eyebrow: { color: '#D5E4CA', fontSize: 9, letterSpacing: 1.4, fontWeight: '800', marginBottom: 7 },
  title: { color: colors.paper, fontSize: 30, lineHeight: 36, fontWeight: '800' },
  species: { color: '#DBE5D8', fontSize: 13, marginTop: 4 },
  infoCard: { marginTop: 14, padding: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 5 },
  infoIcon: { width: 37, height: 37, backgroundColor: colors.greenSoft, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  locationIcon: { backgroundColor: colors.orangeSoft },
  infoCopy: { gap: 3 },
  infoLabel: { color: colors.muted, fontSize: 9, letterSpacing: 1, fontWeight: '800' },
  infoValue: { color: colors.ink, fontSize: 13, fontWeight: '700' },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 9 },
  notes: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  editButton: { marginTop: 15, minHeight: 44 },
  section: { marginTop: 24, gap: 10 },
  eventCard: { flexDirection: 'row', gap: 12, padding: 13 },
  eventIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' },
  eventInfo: { flex: 1, gap: 4 },
  eventTitle: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  eventDate: { color: colors.muted, fontSize: 10 },
  eventNotes: { color: colors.ink, fontSize: 11, lineHeight: 16, marginTop: 3 },
  empty: { alignItems: 'center', padding: 20 },
  emptyEmoji: { fontSize: 25 },
  emptyTitle: { color: colors.ink, fontWeight: '800', fontSize: 14, marginTop: 5 },
  emptyCopy: { color: colors.muted, fontSize: 11, marginTop: 4, textAlign: 'center' },
  reminderCard: { marginTop: 22, gap: 11, backgroundColor: '#EFF1E7' },
  reminderEmoji: { fontSize: 22 },
  reminderTitle: { color: colors.ink, fontWeight: '800', fontSize: 16 },
  reminderCopy: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  reminderButton: { marginTop: 2 },
  deleteButton: { alignItems: 'center', padding: 17, marginTop: 8 },
  deleteText: { color: colors.red, fontSize: 13, fontWeight: '700' },
  success: { color: colors.green, fontSize: 12, marginTop: 10 },
  error: { color: colors.red, fontSize: 12, marginTop: 10 },
  backButton: { minWidth: 140 },
  modal: { flex: 1, padding: spacing.lg, paddingTop: 25, backgroundColor: colors.cream },
  modalTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 17 },
  modalTitle: { color: colors.ink, fontSize: 20, fontWeight: '800' },
  close: { color: colors.green, fontWeight: '700', fontSize: 12 },
  modalShade: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#14261A77' },
  eventModal: { backgroundColor: colors.cream, padding: spacing.lg, borderTopLeftRadius: 26, borderTopRightRadius: 26, gap: 15, paddingBottom: 35 },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' }
});
