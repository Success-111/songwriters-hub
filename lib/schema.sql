-- ============================================================
-- Songwriters App — Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── Profiles ─────────────────────────────────────────────
create table public.profiles (
  id          uuid references auth.users on delete cascade primary key,
  email       text not null,
  full_name   text,
  avatar_url  text,
  created_at  timestamptz default now()
);

-- Auto-create profile on sign up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── Songs ────────────────────────────────────────────────
create table public.songs (
  id          uuid default uuid_generate_v4() primary key,
  user_id     uuid references auth.users on delete cascade not null,
  title       text not null default 'Untitled Song',
  lyrics      text default '',
  notes       text default '',
  genre       text default '',
  key         text default 'C Major',
  bpm         integer default 120,
  status      text default 'draft' check (status in ('complete', 'draft', 'idea')),
  duration    text,
  audio_url   text,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Row Level Security
alter table public.songs enable row level security;

create policy "Users can view their own songs"
  on public.songs for select
  using (auth.uid() = user_id);

create policy "Users can insert their own songs"
  on public.songs for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own songs"
  on public.songs for update
  using (auth.uid() = user_id);

create policy "Users can delete their own songs"
  on public.songs for delete
  using (auth.uid() = user_id);

-- ─── Voice Notes ──────────────────────────────────────────
create table public.voice_notes (
  id          uuid default uuid_generate_v4() primary key,
  user_id     uuid references auth.users on delete cascade not null,
  song_id     uuid references public.songs on delete set null,
  label       text not null default 'Voice Note',
  duration    text not null default '0:00',
  file_url    text,
  created_at  timestamptz default now()
);

alter table public.voice_notes enable row level security;

create policy "Users can manage their own voice notes"
  on public.voice_notes for all
  using (auth.uid() = user_id);

-- ─── Storage buckets ──────────────────────────────────────
-- Create a storage bucket for audio files in the Supabase dashboard:
-- Storage → New Bucket → Name: "audio" → Private
-- Then add policy: authenticated users can upload/read their own files
