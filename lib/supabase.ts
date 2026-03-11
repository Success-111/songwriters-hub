// lib/supabase.ts
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';
import { storage } from './storage';

// 🔑 Replace with your actual Supabase project URL and anon key
const SUPABASE_URL = 'https://bxikhvgmlnnjtfkxjkpw.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_iGNimJLQyr9EPcaG9R-iiw_ruIKGTx-';

// Create a single Supabase client
export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage, // universal storage
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// ─── Auth helpers ────────────────────────────────────────────────────────────
export const signUp = async (email: string, password: string, fullName: string) => {
  if (!supabase) return { data: null, error: new Error('Supabase not initialized') };
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  return { data, error };
};

export const signIn = async (email: string, password: string) => {
  if (!supabase) return { data: null, error: new Error('Supabase not initialized') };
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { data, error };
};

export const signOut = async () => {
  if (!supabase) return { error: new Error('Supabase not initialized') };
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getSession = async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session ?? null;
};

// ─── Song helpers ────────────────────────────────────────────────────────────
export const fetchSongs = async (userId: string) => {
  if (!supabase) return { data: [], error: new Error('Supabase not initialized') };
  const { data, error } = await supabase
    .from('songs')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });
  return { data, error };
};

export const createSong = async (
  song: Omit<import('../types').Song, 'id' | 'created_at' | 'updated_at'>
) => {
  if (!supabase) return { data: null, error: new Error('Supabase not initialized') };
  const timestamp = new Date().toISOString();
  const { data, error } = await supabase
    .from('songs')
    .insert([{ ...song, created_at: timestamp, updated_at: timestamp }])
    .select()
    .single();
  return { data, error };
};

export const updateSong = async (id: string, updates: Partial<import('../types').Song>) => {
  if (!supabase) return { data: null, error: new Error('Supabase not initialized') };
  const { data, error } = await supabase
    .from('songs')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  return { data, error };
};

export const deleteSong = async (id: string) => {
  if (!supabase) return { error: new Error('Supabase not initialized') };
  const { error } = await supabase.from('songs').delete().eq('id', id);
  return { error };
};

// ─── Voice note helpers ──────────────────────────────────────────────────────
export const fetchVoiceNotes = async (userId: string) => {
  if (!supabase) return { data: [], error: new Error('Supabase not initialized') };
  const { data, error } = await supabase
    .from('voice_notes')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return { data, error };
};

export const saveVoiceNote = async (
  note: Omit<import('../types').VoiceNote, 'id' | 'created_at'>
) => {
  if (!supabase) return { data: null, error: new Error('Supabase not initialized') };
  const timestamp = new Date().toISOString();
  const { data, error } = await supabase
    .from('voice_notes')
    .insert([{ ...note, created_at: timestamp }])
    .select()
    .single();
  return { data, error };
};