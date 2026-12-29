import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { useAuth } from '../../src/auth/AuthContext';
import { Button, Card, Chip, Field, ScreenTitle } from '../../src/components/ui';
import { colors, spacing } from '../../src/theme';

export default function AssistantScreen() {
  const { request } = useAuth();
  const listRef = useRef(null);
  const [plants, setPlants] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [selectedPlant, setSelectedPlant] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const selectedPlantName = useMemo(
    () => plants.find((plant) => plant.id === selectedPlant)?.nickname,
    [plants, selectedPlant]
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [plantRows, sessionRows] = await Promise.all([
        request('/plants'),
        request('/ai/sessions')
      ]);
      setPlants(plantRows);
      setSessions(sessionRows);
      if (plantRows.length) setSelectedPlant((current) => current || plantRows[0].id);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [request]);

  useFocusEffect(useCallback(() => {
    loadData();
  }, [loadData]));

  async function openSession(item) {
    setError('');
    setLoading(true);
    try {
      const rows = await request(`/ai/sessions/${item.id}/messages`);
      setSessionId(item.id);
      setSelectedPlant(item.plant_id || '');
      setMessages(rows.map((message) => ({ id: message.id, role: message.role, content: message.content })));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function startNewChat() {
    setSessionId(null);
    setMessages([]);
    setQuestion('');
    setError('');
  }

  async function sendQuestion(text = question) {
    const prompt = text.trim();
    if (prompt.length < 5 || sending) return;

    const optimisticMessage = { id: `local-${Date.now()}`, role: 'user', content: prompt };
    setMessages((current) => [...current, optimisticMessage]);
    setQuestion('');
    setSending(true);
    setError('');
    try {
      const result = await request('/ai/ask', {
        method: 'POST',
        body: {
          question: prompt,
          ...(selectedPlant ? { plant_id: selectedPlant } : {}),
          ...(sessionId ? { session_id: sessionId } : {})
        }
      });
      setSessionId(result.session_id);
      setMessages((current) => [
        ...current,
        { id: `answer-${Date.now()}`, role: 'assistant', content: result.answer }
      ]);
      setSessions(await request('/ai/sessions'));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSending(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 120);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={88}>
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        ListHeaderComponent={
          <>
            <ScreenTitle eyebrow="SAVJETI PRILAGOĐENI TVOJOJ BILJCI" title="Zeleni savjetnik" subtitle="Pitaj o njezi, listovima ili uslovima uzgoja." />
            <Card style={styles.contextCard}>
              <Text style={styles.contextLabel}>O KOJOJ BILJCI PRIČAMO?</Text>
              <View style={styles.chips}>
                <Chip label="Sve biljke" selected={!selectedPlant} onPress={() => setSelectedPlant('')} />
                {plants.map((plant) => (
                  <Chip key={plant.id} label={plant.nickname} selected={selectedPlant === plant.id} onPress={() => setSelectedPlant(plant.id)} />
                ))}
              </View>
              {selectedPlantName ? <Text style={styles.contextHint}>Savjet će koristiti podatke za {selectedPlantName} i njenu istoriju njege.</Text> : null}
            </Card>
            <View style={styles.historyTop}>
              <Text style={styles.historyLabel}>TVOJI RAZGOVORI</Text>
              <Pressable onPress={startNewChat}><Text style={styles.newChat}>+ Novi razgovor</Text></Pressable>
            </View>
            {sessions.length ? (
              <View style={styles.sessions}>
                {sessions.slice(0, 5).map((item) => (
                  <Pressable key={item.id} onPress={() => openSession(item)}>
                    <Text style={[styles.sessionChip, sessionId === item.id && styles.sessionChipActive]} numberOfLines={1}>
                      {item.title || 'Savjet o biljci'}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
            <View style={styles.disclaimer}>
              <Text style={styles.disclaimerIcon}>✳</Text>
              <Text style={styles.disclaimerText}>AI koristi tvoje podatke o biljci i nedavnoj njezi. Savjeti su informativni.</Text>
            </View>
            {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
            {loading ? <ActivityIndicator color={colors.green} style={{ padding: 12 }} /> : null}
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.botIcon}><Text style={{ fontSize: 28 }}>🌱</Text></View>
            <Text style={styles.emptyTitle}>Tu sam za tvoje biljke</Text>
            <Text style={styles.emptyCopy}>Pitaj, na primjer, zašto listovi žute ili koliko svjetla treba biljci.</Text>
            <View style={styles.suggestions}>
              {['Zašto listovi žute?', 'Kako da znam kad je žedna?'].map((prompt) => (
                <Pressable key={prompt} onPress={() => sendQuestion(prompt)} style={styles.suggestion}>
                  <Text style={styles.suggestionText}>{prompt}  →</Text>
                </Pressable>
              ))}
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const isAssistant = item.role === 'assistant';
          return (
            <View style={[styles.messageRow, !isAssistant && styles.messageRowUser]}>
              {isAssistant ? <Text style={styles.messageLeaf}>🌿</Text> : null}
              <View style={[styles.message, isAssistant ? styles.messageAssistant : styles.messageUser]}>
                <Text style={[styles.messageText, !isAssistant && styles.messageTextUser]}>{item.content}</Text>
              </View>
            </View>
          );
        }}
        ListFooterComponent={sending ? (
          <View style={styles.typing}><ActivityIndicator color={colors.green} size="small" /><Text style={styles.typingText}>Razmišljam o tvojoj biljci...</Text></View>
        ) : null}
      />
      <View style={styles.composer}>
        <Field
          value={question}
          onChangeText={setQuestion}
          placeholder="Napiši pitanje..."
          multiline
          inputStyle={styles.composerInput}
          style={styles.questionField}
        />
        <Button
          title="↑"
          onPress={() => sendQuestion()}
          disabled={question.trim().length < 5 || sending}
          style={styles.sendButton}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { padding: spacing.lg, paddingTop: 23, paddingBottom: 15, flexGrow: 1 },
  contextCard: { gap: 11, padding: 14, marginBottom: 16 },
  contextLabel: { color: colors.muted, fontSize: 9, letterSpacing: 1, fontWeight: '900' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  contextHint: { color: colors.muted, fontSize: 10, lineHeight: 15 },
  historyTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 },
  historyLabel: { color: colors.muted, fontSize: 9, letterSpacing: 1, fontWeight: '900' },
  newChat: { color: colors.green, fontSize: 11, fontWeight: '800' },
  sessions: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 12 },
  sessionChip: { maxWidth: 150, overflow: 'hidden', color: colors.muted, backgroundColor: colors.paper, paddingVertical: 8, paddingHorizontal: 11, borderRadius: 16, fontSize: 10 },
  sessionChipActive: { backgroundColor: colors.greenSoft, color: colors.green, fontWeight: '800' },
  disclaimer: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 11, borderRadius: 14, backgroundColor: '#EFF1E7', marginBottom: 14 },
  disclaimerIcon: { color: colors.green, fontSize: 16, fontWeight: '900' },
  disclaimerText: { flex: 1, color: colors.muted, fontSize: 10, lineHeight: 15 },
  empty: { alignItems: 'center', paddingHorizontal: 16, paddingTop: 18, paddingBottom: 24 },
  botIcon: { width: 58, height: 58, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenSoft, marginBottom: 12 },
  emptyTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  emptyCopy: { color: colors.muted, fontSize: 11, textAlign: 'center', lineHeight: 17, marginTop: 6, maxWidth: 275 },
  suggestions: { alignSelf: 'stretch', gap: 8, marginTop: 16 },
  suggestion: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper, borderRadius: 14, padding: 12 },
  suggestionText: { color: colors.green, fontSize: 11, fontWeight: '700' },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginBottom: 10 },
  messageRowUser: { justifyContent: 'flex-end' },
  messageLeaf: { fontSize: 14, marginBottom: 8 },
  message: { maxWidth: '84%', borderRadius: 17, padding: 12 },
  messageAssistant: { backgroundColor: colors.paper, borderBottomLeftRadius: 5 },
  messageUser: { backgroundColor: colors.green, borderBottomRightRadius: 5 },
  messageText: { color: colors.ink, fontSize: 12, lineHeight: 18 },
  messageTextUser: { color: colors.paper },
  typing: { flexDirection: 'row', gap: 8, alignItems: 'center', paddingVertical: 9 },
  typingText: { color: colors.muted, fontSize: 11 },
  error: { color: colors.red, fontSize: 11, lineHeight: 16, marginBottom: 9 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 15, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.paper },
  questionField: { flex: 1 },
  composerInput: { minHeight: 45, maxHeight: 100, paddingVertical: 10 },
  sendButton: { width: 47, minHeight: 47, borderRadius: 16, paddingHorizontal: 0 }
});
