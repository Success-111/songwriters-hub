import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, Switch, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { signOut } from '../../lib/supabase';
import { Spacing, Radius } from '../../constants/theme';

export default function ProfileScreen() {
  const { colors, isDark } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState(true);
  const [autoSave, setAutoSave] = useState(true);

  const handleSignOut = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/auth/login');
        },
      },
    ]);
  };

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase()
    : user?.email?.[0]?.toUpperCase() ?? '?';

  const name = user?.user_metadata?.full_name ?? 'Songwriter';
  const email = user?.email ?? '';

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>{title}</Text>
      <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {children}
      </View>
    </View>
  );

  const Row = ({ icon, label, value, onPress, danger, right }: any) => (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: colors.border }]}
      onPress={onPress}
      disabled={!onPress && !right}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={styles.rowLeft}>
        <View style={[styles.rowIcon, { backgroundColor: danger ? '#fee2e2' : colors.accentSoft }]}>
          <Ionicons name={icon} size={16} color={danger ? '#dc2626' : colors.accent} />
        </View>
        <Text style={[styles.rowLabel, { color: danger ? '#dc2626' : colors.text }]}>{label}</Text>
      </View>
      {right ?? (
        <View style={styles.rowRight}>
          {value && <Text style={[styles.rowValue, { color: colors.textMuted }]}>{value}</Text>}
          {onPress && <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />}
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.heading, { color: colors.text }]}>Profile</Text>
        </View>

        {/* Avatar */}
        <View style={styles.avatarArea}>
          <LinearGradient
            colors={['#7c3aed', '#c026d3', '#ec4899']}
            style={styles.avatar}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          >
            <Text style={styles.avatarText}>{initials}</Text>
          </LinearGradient>
          <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
          <Text style={[styles.email, { color: colors.textMuted }]}>{email}</Text>
          <View style={[styles.badge, { backgroundColor: colors.accentSoft }]}>
            <Ionicons name="musical-note" size={12} color={colors.accent} />
            <Text style={[styles.badgeText, { color: colors.accent }]}>Songwriter</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: 'Songs', value: '4' },
            { label: 'Complete', value: '2' },
            { label: 'Drafts', value: '1' },
          ].map(stat => (
            <View key={stat.label} style={[styles.stat, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.statValue, { color: colors.accent }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Settings */}
        <Section title="PREFERENCES">
          <Row
            icon="notifications-outline"
            label="Notifications"
            right={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ true: colors.accent, false: colors.border }}
                thumbColor="white"
              />
            }
          />
          <Row
            icon="save-outline"
            label="Auto-save"
            right={
              <Switch
                value={autoSave}
                onValueChange={setAutoSave}
                trackColor={{ true: colors.accent, false: colors.border }}
                thumbColor="white"
              />
            }
          />
        </Section>

        <Section title="ACCOUNT">
          <Row icon="person-outline" label="Edit Profile" onPress={() => {}} />
          <Row icon="key-outline" label="Change Password" onPress={() => {}} />
          <Row icon="cloud-upload-outline" label="Export Songs" onPress={() => {}} />
        </Section>

        <Section title="SUPPORT">
          <Row icon="help-circle-outline" label="Help & FAQ" onPress={() => {}} />
          <Row icon="star-outline" label="Rate the App" onPress={() => {}} />
          <Row icon="information-circle-outline" label="Version" value="1.0.0" />
        </Section>

        {/* Sign out */}
        <TouchableOpacity
          style={[styles.signOutBtn, { borderColor: '#fca5a5' }]}
          onPress={handleSignOut}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={18} color="#dc2626" />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: Spacing.lg, paddingBottom: 0 },
  heading: { fontSize: 28, fontWeight: '800' },
  avatarArea: { alignItems: 'center', paddingVertical: Spacing.xl },
  avatar: { width: 84, height: 84, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md, shadowColor: '#7c3aed', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 20, elevation: 10 },
  avatarText: { fontSize: 32, fontWeight: '800', color: 'white' },
  name: { fontSize: 22, fontWeight: '700' },
  email: { fontSize: 14, marginTop: 4 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 5, borderRadius: Radius.full, marginTop: 10 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  statsRow: { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: 12, marginBottom: Spacing.md },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 16, borderRadius: Radius.lg, borderWidth: 1 },
  statValue: { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 12, marginTop: 2 },
  section: { marginBottom: Spacing.sm, paddingHorizontal: Spacing.lg },
  sectionTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginBottom: 8 },
  sectionCard: { borderRadius: Radius.lg, borderWidth: 1, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 14, borderBottomWidth: 1 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { fontSize: 15 },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowValue: { fontSize: 14 },
  signOutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginHorizontal: Spacing.lg, marginTop: Spacing.lg, paddingVertical: 14, borderRadius: Radius.lg, borderWidth: 1 },
  signOutText: { fontSize: 15, fontWeight: '700', color: '#dc2626' },
});
