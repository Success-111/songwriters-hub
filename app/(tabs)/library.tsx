import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  RefreshControl, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { fetchSongs, deleteSong } from '../../lib/supabase';
import { Song } from '../../types';
import { STATUS_META, Spacing, Radius } from '../../constants/theme';

const MOCK_SONGS: Song[] = [
  { id: '1', user_id: '', title: 'Midnight Wanderer', genre: 'Folk', key: 'C Major', bpm: 92, status: 'complete', lyrics: '[Verse 1]\nWalking down the midnight street\nNeon signs beneath my feet', notes: 'Try fingerpicking. Capo 3.', duration: '3:42', created_at: '', updated_at: '2026-03-10' },
  { id: '2', user_id: '', title: 'Golden Hours', genre: 'Indie Pop', key: 'G Major', bpm: 118, status: 'draft', lyrics: '[Verse 1]\nSunlight pours through dusty blinds', notes: 'Needs bridge.', duration: '2:58', created_at: '', updated_at: '2026-03-08' },
  { id: '3', user_id: '', title: 'Rust & Rain', genre: 'Blues Rock', key: 'A Minor', bpm: 76, status: 'idea', lyrics: '[Intro riff idea]\nHeavy, low, slow bending notes', notes: '12-bar blues.', created_at: '', updated_at: '2026-03-05' },
  { id: '4', user_id: '', title: 'Paper Planes', genre: 'Acoustic', key: 'D Major', bpm: 104, status: 'complete', lyrics: '[Verse 1]\nFolded up my dreams tonight', notes: 'Ready to record.', duration: '3:21', created_at: '', updated_at: '2026-02-28' },
];

export default function LibraryScreen() {
  const { colors, isDark } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [songs, setSongs] = useState<Song[]>(MOCK_SONGS);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadSongs = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await fetchSongs(user.id);
    if (data && data.length > 0) setSongs(data as Song[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { loadSongs(); }, [loadSongs]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSongs();
    setRefreshing(false);
  };

  const handleDelete = (song: Song) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      'Delete Song',
      `Delete "${song.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            await deleteSong(song.id);
            setSongs(prev => prev.filter(s => s.id !== song.id));
          },
        },
      ]
    );
  };

  const filtered = songs.filter(s => {
    const matchSearch = s.title.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || s.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const renderSong = ({ item }: { item: Song }) => {
    const meta = STATUS_META[item.status];
    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => router.push({ pathname: '/(tabs)/write', params: { songId: item.id, songData: JSON.stringify(item) } })}
        activeOpacity={0.75}
      >
        <View style={styles.cardTop}>
          <View style={styles.cardLeft}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{item.title}</Text>
            <Text style={[styles.cardMeta, { color: colors.textMuted }]}>
              {item.genre} · {item.key} · {item.bpm} BPM
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: meta.bg }]}>
            <Text style={[styles.statusText, { color: meta.text }]}>{meta.label}</Text>
          </View>
        </View>
        <View style={styles.cardActions}>
          <Text style={[styles.cardDate, { color: colors.textMuted }]}>
            {item.updated_at ? `Edited ${item.updated_at.split('T')[0]}` : ''}
          </Text>
          <View style={styles.actionBtns}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.surface2 }]}
              onPress={() => router.push({ pathname: '/(tabs)/write', params: { songId: item.id, songData: JSON.stringify(item) } })}
            >
              <Ionicons name="create-outline" size={16} color={colors.accent} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.accentSoft }]}
              onPress={() => router.push({ pathname: '/(tabs)/player', params: { songData: JSON.stringify(item) } })}
            >
              <Ionicons name="play" size={16} color={colors.accent} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#fee2e2' }]}
              onPress={() => handleDelete(item)}
            >
              <Ionicons name="trash-outline" size={16} color="#dc2626" />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.heading, { color: colors.text }]}>My Songs</Text>
          <Text style={[styles.subheading, { color: colors.textMuted }]}>
            {songs.length} songs in your library
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push('/(tabs)/write');
          }}
        >
          <LinearGradient
            colors={['#7c3aed', '#c026d3']}
            style={styles.newBtn}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Ionicons name="add" size={20} color="white" />
            <Text style={styles.newBtnText}>New</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={[styles.searchRow, { backgroundColor: colors.surface2, borderColor: colors.border }]}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search songs..."
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter chips */}
      <View style={styles.filters}>
        {['all', 'complete', 'draft', 'idea'].map(s => (
          <TouchableOpacity
            key={s}
            style={[
              styles.chip,
              {
                backgroundColor: filterStatus === s ? colors.accent : colors.surface2,
                borderColor: filterStatus === s ? colors.accent : colors.border,
              },
            ]}
            onPress={() => setFilterStatus(s)}
          >
            <Text style={[styles.chipText, { color: filterStatus === s ? 'white' : colors.textMuted }]}>
              {s === 'all' ? 'All' : STATUS_META[s as keyof typeof STATUS_META].label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      {loading ? (
        <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={renderSong}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.accent}
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="musical-notes-outline" size={48} color={colors.border} />
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>No songs found</Text>
              <Text style={[styles.emptySubtext, { color: colors.textSubtle }]}>
                Tap "New" to write your first song
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: Spacing.lg, paddingBottom: Spacing.md },
  heading: { fontSize: 28, fontWeight: '800' },
  subheading: { fontSize: 13, marginTop: 2 },
  newBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 16, paddingVertical: 10, borderRadius: Radius.md },
  newBtnText: { color: 'white', fontWeight: '700', fontSize: 14 },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.lg, padding: 12, borderRadius: Radius.md, borderWidth: 1, gap: 8, marginBottom: 12 },
  searchInput: { flex: 1, fontSize: 14 },
  filters: { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: 8, marginBottom: Spacing.md },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: Radius.full, borderWidth: 1 },
  chipText: { fontSize: 12, fontWeight: '600' },
  list: { paddingHorizontal: Spacing.lg, paddingBottom: 100, gap: 12 },
  card: { borderRadius: Radius.lg, padding: Spacing.md, borderWidth: 1 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm },
  cardLeft: { flex: 1, marginRight: 8 },
  cardTitle: { fontSize: 17, fontWeight: '700' },
  cardMeta: { fontSize: 12, marginTop: 3 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full },
  statusText: { fontSize: 11, fontWeight: '600' },
  cardActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardDate: { fontSize: 11 },
  actionBtns: { flexDirection: 'row', gap: 8 },
  actionBtn: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: 16, fontWeight: '600', marginTop: 12 },
  emptySubtext: { fontSize: 13, marginTop: 4 },
});
