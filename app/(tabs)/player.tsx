import { Ionicons } from '@expo/vector-icons';
import { Audio, AVPlaybackStatus } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Animated, Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Radius, Spacing } from '../../constants/theme';
import { useTheme } from '../../hooks/useTheme';
import { Song } from '../../types';

const { width } = Dimensions.get('window');

const MOCK_SONG: Song = {
  id: '1', user_id: '', title: 'Midnight Wanderer', genre: 'Folk',
  key: 'C Major', bpm: 92, status: 'complete',
  lyrics: '[Verse 1]\nWalking down the midnight street\nNeon signs beneath my feet\nEvery shadow tells a tale\nEvery heartbeat leaves a trail\n\n[Chorus]\nI\'m a midnight wanderer\nLost between the stars and dawn\nSearching for the words to sing\nThe song that keeps me holding on',
  notes: 'Try fingerpicking pattern in verse. Capo 3.',
  duration: '3:42', created_at: '', updated_at: '',
};

export default function PlayerScreen() {
  const { colors, isDark } = useTheme();
  const params = useLocalSearchParams();
  const song: Song = params.songData ? JSON.parse(params.songData as string) : MOCK_SONG;

  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(1);
  const soundRef = useRef<Audio.Sound | null>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const waveAnims = useRef(Array.from({ length: 24 }, () => new Animated.Value(4))).current;

  const animateWaves = useCallback((play: boolean) => {
    waveAnims.forEach((anim, i) => {
      if (play) {
        Animated.loop(
          Animated.sequence([
            Animated.timing(anim, {
              toValue: Math.random() * 24 + 6,
              duration: 300 + Math.random() * 400,
              useNativeDriver: false,
            }),
            Animated.timing(anim, {
              toValue: 4,
              duration: 300 + Math.random() * 400,
              useNativeDriver: false,
            }),
          ])
        ).start();
      } else {
        anim.stopAnimation();
        Animated.timing(anim, { toValue: 4, duration: 200, useNativeDriver: false }).start();
      }
    });
  }, [waveAnims]);

  useEffect(() => {
    animateWaves(isPlaying);
  }, [isPlaying, animateWaves]);

  // If there's a real audio_url, load it with expo-av
  useEffect(() => {
    if (song.audio_url) {
      (async () => {
        const { sound } = await Audio.Sound.createAsync(
          { uri: song.audio_url! },
          { shouldPlay: false },
          onPlaybackStatusUpdate
        );
        soundRef.current = sound;
      })();
    }
    return () => { soundRef.current?.unloadAsync(); };
  }, [song.audio_url]);

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (!status.isLoaded) return;
    setPosition(status.positionMillis);
    setDuration(status.durationMillis ?? 1);
    if (status.didJustFinish) setIsPlaying(false);
  };

  const togglePlay = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (soundRef.current) {
      if (isPlaying) {
        await soundRef.current.pauseAsync();
      } else {
        await soundRef.current.playAsync();
      }
    }
    setIsPlaying(p => !p);
  };

  const fmt = (ms: number) => {
    const s = Math.floor(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  const progressPct = duration > 0 ? position / duration : 0;
  const barWidth = (width - Spacing.lg * 2) * progressPct;

  const handleSeek = (e: any) => {
    const tapX = e.nativeEvent.locationX;
    const totalWidth = width - Spacing.lg * 2;
    const pct = Math.max(0, Math.min(1, tapX / totalWidth));
    const newPos = pct * duration;
    setPosition(newPos);
    soundRef.current?.setPositionAsync(newPos);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Album art */}
      <View style={styles.artArea}>
        <LinearGradient
          colors={['#7c3aed', '#c026d3', '#ec4899']}
          style={styles.albumArt}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.artInnerRing} />
          <Ionicons name="musical-notes" size={64} color="rgba(255,255,255,0.9)" />
        </LinearGradient>
      </View>

      {/* Song info */}
      <View style={styles.infoArea}>
        <Text style={[styles.songTitle, { color: colors.text }]}>{song.title}</Text>
        <Text style={[styles.songMeta, { color: colors.textMuted }]}>
          {song.genre} · {song.key} · {song.bpm} BPM
        </Text>
      </View>

      {/* Waveform */}
      <View style={styles.waveform}>
        {waveAnims.map((anim, i) => (
          <Animated.View
            key={i}
            style={[styles.waveBar, {
              height: anim,
              backgroundColor: isPlaying
                ? i % 3 === 0 ? colors.accent : colors.accentLight
                : colors.border,
            }]}
          />
        ))}
      </View>

      {/* Progress */}
      <View style={[styles.progressContainer, { marginHorizontal: Spacing.lg }]}>
        <TouchableOpacity
          style={[styles.progressTrack, { backgroundColor: colors.border }]}
          onPress={handleSeek}
          activeOpacity={1}
        >
          <Animated.View style={[styles.progressFill, { width: barWidth, backgroundColor: colors.accent }]} />
          <View style={[styles.progressThumb, { left: barWidth - 6, backgroundColor: colors.accent }]} />
        </TouchableOpacity>
        <View style={styles.timeRow}>
          <Text style={[styles.timeText, { color: colors.textMuted }]}>{fmt(position)}</Text>
          <Text style={[styles.timeText, { color: colors.textMuted }]}>{song.duration ?? '--:--'}</Text>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.controlBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setPosition(0);
            soundRef.current?.setPositionAsync(0);
          }}
        >
          <Ionicons name="play-skip-back" size={26} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity onPress={togglePlay} activeOpacity={0.85}>
          <LinearGradient
            colors={['#7c3aed', '#c026d3']}
            style={styles.playBtn}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          >
            <Ionicons name={isPlaying ? 'pause' : 'play'} size={30} color="white" />
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setIsPlaying(false);
            setPosition(duration);
          }}
        >
          <Ionicons name="play-skip-forward" size={26} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Lyrics preview */}
      <View style={[styles.lyricsCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.lyricsLabel, { color: colors.textMuted }]}>LYRICS</Text>
        <Text style={[styles.lyricsText, { color: colors.text }]} numberOfLines={6}>
          {song.lyrics || 'No lyrics yet.'}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  artArea: { alignItems: 'center', paddingTop: Spacing.xl, paddingBottom: Spacing.lg },
  albumArt: {
    width: 200, height: 200, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#7c3aed', shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.45, shadowRadius: 32, elevation: 16,
  },
  artInnerRing: {
    position: 'absolute', width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  infoArea: { alignItems: 'center', paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  songTitle: { fontSize: 26, fontWeight: '800', textAlign: 'center' },
  songMeta: { fontSize: 14, marginTop: 6 },
  waveform: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 40, paddingHorizontal: Spacing.lg, gap: 3, marginBottom: Spacing.lg },
  waveBar: { width: 3, borderRadius: 2 },
  progressContainer: { marginBottom: Spacing.md },
  progressTrack: { height: 4, borderRadius: 2, position: 'relative' },
  progressFill: { position: 'absolute', left: 0, top: 0, height: 4, borderRadius: 2 },
  progressThumb: { position: 'absolute', top: -4, width: 12, height: 12, borderRadius: 6 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  timeText: { fontSize: 12 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 32, marginBottom: Spacing.xl },
  controlBtn: { padding: 8 },
  playBtn: {
    width: 68, height: 68, borderRadius: 34,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#7c3aed', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45, shadowRadius: 16, elevation: 10,
  },
  lyricsCard: {
    marginHorizontal: Spacing.lg, borderRadius: Radius.lg,
    padding: Spacing.md, borderWidth: 1,
  },
  lyricsLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 8, textTransform: 'uppercase' },
  lyricsText: { fontSize: 14, lineHeight: 22 },
});
