export type SongStatus = 'complete' | 'draft' | 'idea';

export interface Song {
  id: string;
  user_id: string;
  title: string;
  lyrics: string;
  notes: string;
  genre: string;
  key: string;
  bpm: number;
  status: SongStatus;
  duration?: string;
  audio_url?: string;
  created_at: string;
  updated_at: string;
}

export interface VoiceNote {
  id: string;
  song_id?: string;
  user_id: string;
  label: string;
  duration: string;
  file_url?: string;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  created_at: string;
}
