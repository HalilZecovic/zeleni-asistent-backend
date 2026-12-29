import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Chip, Field } from './ui';
import { colors, spacing } from '../theme';

const LIGHT_LEVELS = [
  { value: 'low', label: 'Slabo' },
  { value: 'medium', label: 'Srednje' },
  { value: 'bright_indirect', label: 'Indirektno' },
  { value: 'direct', label: 'Direktno' }
];

export default function PlantForm({ species, initialPlant, onSubmit, onCancel, saving }) {
  const [speciesId, setSpeciesId] = useState(initialPlant?.species_id ?? '');
  const [nickname, setNickname] = useState(initialPlant?.nickname ?? '');
  const [location, setLocation] = useState(initialPlant?.location ?? '');
  const [lightLevel, setLightLevel] = useState(initialPlant?.light_level ?? 'bright_indirect');
  const [notes, setNotes] = useState(initialPlant?.notes ?? '');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!speciesId && species.length) setSpeciesId(species[0].id);
  }, [species, speciesId]);

  async function submit() {
    if (!nickname.trim()) {
      setError('Upiši ime biljke.');
      return;
    }
    if (!initialPlant && !speciesId) {
      setError('Izaberi vrstu biljke.');
      return;
    }
    setError('');
    await onSubmit({
      ...(initialPlant ? {} : { species_id: speciesId }),
      nickname: nickname.trim(),
      location: location.trim() || null,
      light_level: lightLevel,
      notes: notes.trim() || null
    });
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      {!initialPlant ? (
        <View style={styles.group}>
          <Text style={styles.label}>Vrsta biljke</Text>
          <View style={styles.chips}>
            {species.map((item) => (
              <Chip
                key={item.id}
                label={item.common_name}
                selected={speciesId === item.id}
                onPress={() => setSpeciesId(item.id)}
              />
            ))}
          </View>
        </View>
      ) : null}
      <Field label="Kako je zoveš?" value={nickname} onChangeText={setNickname} placeholder="Npr. Monstera" />
      <Field label="Gdje se nalazi?" value={location} onChangeText={setLocation} placeholder="Npr. dnevna soba" />
      <View style={styles.group}>
        <Text style={styles.label}>Svjetlost</Text>
        <View style={styles.chips}>
          {LIGHT_LEVELS.map((item) => (
            <Chip
              key={item.value}
              label={item.label}
              selected={lightLevel === item.value}
              onPress={() => setLightLevel(item.value)}
            />
          ))}
        </View>
      </View>
      <Field
        label="Bilješke"
        value={notes}
        onChangeText={setNotes}
        placeholder="Posebnosti, simptomi ili zapažanja"
        multiline
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.actions}>
        <Button title={initialPlant ? 'Sačuvaj izmjene' : 'Dodaj biljku'} onPress={submit} loading={saving} />
        <Button title="Odustani" variant="secondary" onPress={onCancel} disabled={saving} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingBottom: spacing.xl },
  group: { gap: 9 },
  label: { color: colors.ink, fontSize: 13, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  error: { color: colors.red, fontSize: 13 },
  actions: { gap: 9, marginTop: spacing.sm }
});
