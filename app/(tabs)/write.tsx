import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { createSong, updateSong } from '../../lib/supabase';
import { Song } from '../../types';
import { GENRES, MUSICAL_KEYS, STATUS_META, Spacing, Radius } from '../../constants/theme';

export default function WriteScreen() {
  const { colors, isDark } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams();

  const existingSong: Song | null = params.songData
    ? JSON.parse(params.songData as string)
    : null;

  const [title, setTitle] = useState(existingSong?.title ?? '');
  const [lyrics, setLyrics] = useState(existingSong?.lyrics ?? '');
  const [notes, setNotes] = useState(existingSong?.notes ?? '');
  const [genre, setGenre] = useState(existingSong?.genre ?? '');
  const [key, setKey] = useState(existingSong?.key ?? 'C Major');
  const [bpm, setBpm] = useState(String(existingSong?.bpm ?? 120));
  const [status, setStatus] = useState<Song['status']>(existingSong?.status ?? 'draft');
  const [activeTab, setActiveTab] = useState<'lyrics' | 'notes'>('lyrics');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showKeyPicker, setShowKeyPicker] = useState(false);
  const [showGenrePicker, setShowGenrePicker] = useState(false);
  const [showStatusPicker, setShowStatusPicker] = useState(false);

  // Voice recording state
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [showRecorder, setShowRecorder] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Missing title', 'Please give your song a title.');
      return;
    }
    setSaving(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const songData = {
      user_id: user?.id ?? '',
      title: title.trim(),
      lyrics, notes, genre, key,
      bpm: Number(bpm) || 120,
      status,
    };

    if (existingSong?.id) {
      await updateSong(existingSong.id, songData);
    } else {
      await createSong(songData);
    }

    setSaving(false);
    setSaved(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTimeout(() => setSaved(false), 2000);
  };

  const startRecording = async () => {
    try {
      const perm = await Audio.requestPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Microphone access is required for voice notes.');
        return;
      }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording: rec } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(rec);
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => setRecordingSeconds(s => s + 1), 1000);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (err) {
      Alert.alert('Error', 'Could not start recording.');
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    clearInterval(timerRef.current!);
    setIsRecording(false);
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    setRecording(null);
    const dur = `${Math.floor(recordingSeconds / 60)}:${String(recordingSeconds % 60).padStart(2, '0')}`;
    setNotes(n => n + `\n[🎙 Voice note recorded — ${dur}]`);
    setActiveTab('notes');
    setShowRecorder(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const wordCount = lyrics.split(/\s+/).filter(Boolean).length;
  const statusMeta = STATUS_META[status];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TextInput
            style={[styles.titleInput, { color: colors.text }]}
            value={title}
            onChangeText={setTitle}
            placeholder="Song title..."
            placeholderTextColor={colors.textMuted}
          />
          <TouchableOpacity
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={saved ? ['#16a34a', '#16a34a'] : ['#7c3aed', '#c026d3']}
              style={styles.saveBtn}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            >
              <Text style={styles.saveBtnText}>{saved ? 'Saved ✓' : saving ? '...' : 'Save'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Meta chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.metaRow}
        >
          <TouchableOpacity
            style={[styles.metaChip, { backgroundColor: colors.surface2, borderColor: colors.border }]}
            onPress={() => setShowKeyPicker(true)}
          >
            <Ionicons name="musical-note" size={13} color={colors.accent} />
            <Text style={[styles.metaChipText, { color: colors.text }]}>{key}</Text>
          </TouchableOpacity>

          <View style={[styles.metaChip, { backgroundColor: colors.surface2, borderColor: colors.border }]}>
            <TextInput
              style={[styles.bpmInput, { color: colors.text }]}
              value={bpm}
              onChangeText={setBpm}
              keyboardType="number-pad"
              maxLength={3}
            />
            <Text style={[styles.bpmLabel, { color: colors.textMuted }]}>BPM</Text>
          </View>

          <TouchableOpacity
            style={[styles.metaChip, { backgroundColor: colors.surface2, borderColor: colors.border }]}
            onPress={() => setShowGenrePicker(true)}
          >
            <Text style={[styles.metaChipText, { color: colors.text }]}>{genre || 'Genre'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.metaChip, { backgroundColor: statusMeta.bg, borderColor: statusMeta.bg }]}
            onPress={() => setShowStatusPicker(true)}
          >
            <Text style={[styles.metaChipText, { color: statusMeta.text }]}>{statusMeta.label}</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Tabs */}
        <View style={[styles.tabs, { borderBottomColor: colors.border }]}>
          {(['lyrics', 'notes'] as const).map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && { borderBottomColor: colors.accent, borderBottomWidth: 2 }]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, { color: activeTab === tab ? colors.accent : colors.textMuted }]}>
                {tab === 'lyrics' ? '✍️ Lyrics' : '📝 Notes'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Editor */}
        <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
          <TextInput
            style={[styles.editor, { color: colors.text }]}
            value={activeTab === 'lyrics' ? lyrics : notes}
            onChangeText={activeTab === 'lyrics' ? setLyrics : setNotes}
            placeholder={
              activeTab === 'lyrics'
                ? 'Start writing your lyrics...\n\n[Verse 1]\n\n[Chorus]\n\n[Bridge]'
                : 'Producer notes, chord ideas, references...'
            }
            placeholderTextColor={colors.textMuted}
            multiline
            textAlignVertical="top"
          />
        </ScrollView>

        {/* Bottom bar */}
        <View style={[styles.bottomBar, { borderTopColor: colors.border, backgroundColor: colors.bg }]}>
          <Text style={[styles.wordCount, { color: colors.textMuted }]}>{wordCount} words</Text>
          <TouchableOpacity
            style={[styles.voiceBtn, { backgroundColor: colors.accentSoft }]}
            onPress={() => setShowRecorder(true)}
          >
            <Ionicons name="mic-outline" size={16} color={colors.accent} />
            <Text style={[styles.voiceBtnText, { color: colors.accent }]}>Voice Note</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Voice recorder modal */}
      <Modal visible={showRecorder} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.recorderSheet, { backgroundColor: isDark ? '#1a1428' : '#fff' }]}>
            <View style={styles.modalHandle} />
            <Text style={[styles.recorderTitle, { color: colors.text }]}>Voice Note</Text>
            <View style={styles.recorderCenter}>
              {isRecording && (
                <Text style={styles.recTimer}>
                  {Math.floor(recordingSeconds / 60)}:{String(recordingSeconds % 60).padStart(2, '0')}
                </Text>
              )}
              <TouchableOpacity
                style={[styles.recBtn, { backgroundColor: isRecording ? '#ef4444' : colors.accent }]}
                onPress={isRecording ? stopRecording : startRecording}
              >
                <Ionicons name={isRecording ? 'stop' : 'mic'} size={32} color="white" />
              </TouchableOpacity>
              <Text style={[styles.recHint, { color: colors.textMuted }]}>
                {isRecording ? 'Recording... tap to stop' : 'Tap to record'}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.cancelBtn, { borderColor: colors.border }]}
              onPress={() => { setShowRecorder(false); if (isRecording) stopRecording(); }}
            >
              <Text style={[styles.cancelBtnText, { color: colors.textMuted }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Key Picker Modal */}
      <PickerModal
        visible={showKeyPicker}
        title="Select Key"
        options={MUSICAL_KEYS}
        selected={key}
        onSelect={(v: string) => { setKey(v); setShowKeyPicker(false); }}
        onClose={() => setShowKeyPicker(false)}
        isDark={isDark}
        colors={colors}
      />

      {/* Genre Picker */}
      <PickerModal
        visible={showGenrePicker}
        title="Select Genre"
        options={GENRES}
        selected={genre}
        onSelect={(v: string) => { setGenre(v); setShowGenrePicker(false); }}
        onClose={() => setShowGenrePicker(false)}
        isDark={isDark}
        colors={colors}
      />

      {/* Status Picker */}
      <PickerModal
        visible={showStatusPicker}
        title="Status"
        options={['complete', 'draft', 'idea']}
        selected={status}
        onSelect={(v: string) => { setStatus(v as Song['status']); setShowStatusPicker(false); }}
        onClose={() => setShowStatusPicker(false)}
        isDark={isDark}
        colors={colors}
        labelMap={{ complete: 'Complete', draft: 'Draft', idea: 'Idea' }}
      />
    </SafeAreaView>
  );
}

function PickerModal({ visible, title, options, selected, onSelect, onClose, isDark, colors, labelMap }: any) {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={[styles.pickerSheet, { backgroundColor: isDark ? '#1a1428' : '#fff' }]}>
          <View style={styles.modalHandle} />
          <Text style={[styles.pickerTitle, { color: colors.text }]}>{title}</Text>
          <ScrollView>
            {options.map((opt: string) => (
              <TouchableOpacity
                key={opt}
                style={[styles.pickerItem, { borderBottomColor: colors.border }]}
                onPress={() => onSelect(opt)}
              >
                <Text style={[styles.pickerItemText, {
                  color: selected === opt ? colors.accent : colors.text,
                  fontWeight: selected === opt ? '700' : '400',
                }]}>
                  {labelMap ? labelMap[opt] : opt}
                </Text>
                {selected === opt && <Ionicons name="checkmark" size={18} color={colors.accent} />}
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity style={[styles.cancelBtn, { borderColor: colors.border }]} onPress={onClose}>
            <Text style={[styles.cancelBtnText, { color: colors.textMuted }]}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: 12, borderBottomWidth: 1, gap: 12 },
  titleInput: { flex: 1, fontSize: 20, fontWeight: '700' },
  saveBtn: { paddingHorizontal: 18, paddingVertical: 9, borderRadius: Radius.md },
  saveBtnText: { color: 'white', fontWeight: '700', fontSize: 14 },
  metaRow: { paddingHorizontal: Spacing.lg, paddingVertical: 10, gap: 8 },
  metaChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: Radius.full, borderWidth: 1 },
  metaChipText: { fontSize: 13 },
  bpmInput: { fontSize: 13, width: 36, textAlign: 'center' },
  bpmLabel: { fontSize: 12 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabText: { fontSize: 14, fontWeight: '600' },
  editor: { flex: 1, padding: Spacing.lg, fontSize: 15, lineHeight: 26, minHeight: 400 },
  bottomBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.md, borderTopWidth: 1 },
  wordCount: { fontSize: 12 },
  voiceBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.md },
  voiceBtnText: { fontSize: 14, fontWeight: '600' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  recorderSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: Spacing.lg, paddingBottom: 40 },
  recorderTitle: { fontSize: 20, fontWeight: '700', marginBottom: Spacing.xl },
  recorderCenter: { alignItems: 'center', marginBottom: Spacing.xl },
  recTimer: { fontSize: 32, fontWeight: '700', color: '#ef4444', marginBottom: 16, fontVariant: ['tabular-nums'] },
  recBtn: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', shadowColor: '#7c3aed', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 8 },
  recHint: { marginTop: 12, fontSize: 14 },
  cancelBtn: { alignItems: 'center', paddingVertical: 14, borderRadius: Radius.md, borderWidth: 1, marginTop: 8 },
  cancelBtnText: { fontSize: 15, fontWeight: '600' },
  pickerSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: Spacing.lg, paddingBottom: 40, maxHeight: '75%' },
  pickerTitle: { fontSize: 18, fontWeight: '700', marginBottom: Spacing.md },
  pickerItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1 },
  pickerItemText: { fontSize: 15 },
  modalHandle: { width: 40, height: 4, backgroundColor: '#ccc', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
});
