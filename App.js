import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList, Alert } from 'react-native';
import * as Speech from 'expo-speech';

const sampleIntentMap = {
  'check balance': [
    'Open your banking app.',
    'Go to account summary.',
    'Read the displayed balance aloud.',
    'If you want, tap "Download statement" for details.',
  ],
  'send money': [
    'Open your banking app.',
    'Select "Send Money".',
    'Enter recipient phone number or UPI ID.',
    'Input amount and confirm the transaction.',
  ],
  'setup alarm': [
    'Open Clock app.',
    'Tap plus button to add alarm.',
    'Set time and save alarm.',
  ],
  'open whatsapp': [
    'Tap WhatsApp icon.',
    'Open the chat for the person you want to message.',
    'Type or dictate the message and send.',
  ],
};

const inferGuidance = (command) => {
  const lc = command.trim().toLowerCase();
  for (const key of Object.keys(sampleIntentMap)) {
    if (lc.includes(key)) return { intent: key, steps: sampleIntentMap[key] };
  }
  return {
    intent: 'general instruction',
    steps: [
      'Please speak clearly in short steps.',
      'Try commands like "check balance", "send money", or "open WhatsApp".',
      'The assistant will guide you in simple, senior-friendly language.',
    ],
  };
};

export default function App() {
  const [voiceText, setVoiceText] = useState('');
  const [history, setHistory] = useState([]);
  const [guidance, setGuidance] = useState([]);
  const [currentIntent, setCurrentIntent] = useState('');

  const runAssistant = () => {
    if (!voiceText.trim()) {
      Alert.alert('Input needed', 'Please enter a voice command or query.');
      return;
    }
    const { intent, steps } = inferGuidance(voiceText);
    setCurrentIntent(intent);
    setGuidance(steps);
    setHistory((prev) => [{ command: voiceText, intent, timestamp: new Date().toISOString() }, ...prev].slice(0, 20));
    const speakText = `Guidance for ${intent}. ${steps.join('. ')}`;
    Speech.speak(speakText, { language: 'en-US', pitch: 1.0, rate: 1.0 });
  };

  const stopSpeech = () => {
    Speech.stop();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI Voice Guided Phone Assistant POC</Text>

      <View style={styles.micPanel}>
        <TextInput
          style={styles.input}
          placeholder="Type spoken command here (simulate STT)"
          value={voiceText}
          onChangeText={setVoiceText}
          multiline={false}
          returnKeyType="done"
          accessible
          accessibilityLabel="Voice command input"
        />

        <TouchableOpacity style={styles.micButton} onPress={runAssistant} accessibilityLabel="Submit voice command">
          <Text style={styles.micButtonText}>▶ Speak</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.stopButton} onPress={stopSpeech} accessibilityLabel="Stop speaking">
          <Text style={styles.stopButtonText}>■ Stop</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Detected Intent</Text>
        <Text style={styles.intentText}>{currentIntent || 'None yet'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Step-by-Step Guidance</Text>
        <FlatList
          data={guidance}
          keyExtractor={(item, index) => `${item}-${index}`}
          renderItem={({ item, index }) => (
            <Text style={styles.stepItem}>{`${index + 1}. ${item}`}</Text>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No guidance yet.</Text>}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>History</Text>
        <FlatList
          data={history}
          keyExtractor={(item, index) => `${item.timestamp}-${index}`}
          renderItem={({ item }) => <Text style={styles.historyItem}>{`${item.command} → ${item.intent}`}</Text>}
          ListEmptyComponent={<Text style={styles.emptyText}>No commands run yet.</Text>}
          style={styles.historyList}
        />
      </View>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9', padding: 16 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  micPanel: { marginBottom: 14 },
  input: {
    height: 44,
    borderColor: '#444',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  micButton: {
    marginTop: 9,
    backgroundColor: '#1e88e5',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  micButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  stopButton: {
    marginTop: 8,
    backgroundColor: '#d32f2f',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  stopButtonText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  section: { marginVertical: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 6 },
  intentText: { fontSize: 16, color: '#333' },
  stepItem: { fontSize: 15, paddingVertical: 4, color: '#222' },
  historyItem: { fontSize: 14, paddingVertical: 3, color: '#555' },
  emptyText: { color: '#999', fontStyle: 'italic' },
  historyList: { maxHeight: 130 },
});
