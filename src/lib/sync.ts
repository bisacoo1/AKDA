import type { SupabaseClient } from '@supabase/supabase-js';

import type { Draft, SyncStatus } from '../types';
import { supabase } from './supabase';

type SyncResult = 'not-configured' | 'synced';
let anonymousSignIn: Promise<void> | null = null;

export function getSyncLabel(
  status: SyncStatus,
  context: 'default' | 'home' | 'profile' = 'default',
): string {
  if (context === 'profile') {
    if (status === 'synced') return 'Synced with Supabase';
    if (status === 'offline') return 'Offline · saved on this device';
    if (status === 'error') return 'Save issue on this device';
    return 'Saved on this device';
  }

  if (context === 'home') {
    if (status === 'synced') return 'Backed up';
    if (status === 'offline') return 'Saved on this device';
    if (status === 'error') return 'Could not save';
    return 'Saved on this device';
  }

  if (status === 'saving') return 'Saving…';
  if (status === 'synced') return 'Backed up';
  if (status === 'offline') return 'Saved offline';
  if (status === 'error') return 'Save issue';
  return 'Saved';
}

async function getAnonymousClient(): Promise<SupabaseClient | null> {
  if (!supabase) return null;

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (sessionData.session) return supabase;

  if (!anonymousSignIn) {
    anonymousSignIn = supabase.auth.signInAnonymously().then(({ error }) => {
      if (error) throw error;
    }).finally(() => {
      anonymousSignIn = null;
    });
  }
  await anonymousSignIn;

  return supabase;
}

export async function ensureSupabaseSession(): Promise<SupabaseClient> {
  const client = await getAnonymousClient();
  if (!client) {
    throw new Error('Connect AKDA to Supabase before using Gemini writing tools.');
  }
  return client;
}

export async function syncDrafts(
  drafts: Draft[],
  nickname: string,
): Promise<SyncResult> {
  const client = await getAnonymousClient();
  if (!client) return 'not-configured';

  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error('Anonymous session did not return a user.');

  const userId = userData.user.id;

  if (nickname) {
    const { error } = await client.from('profiles').upsert({
      id: userId,
      nickname,
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
  }

  if (drafts.length > 0) {
    const { error } = await client.from('essays').upsert(
      drafts.map((draft) => ({
        id: draft.id,
        owner_id: userId,
        title: draft.title,
        content: draft.content,
        updated_at: draft.updatedAt,
        finished_at: draft.finishedAt ?? null,
      })),
    );
    if (error) throw error;
  }

  const localIds = drafts.map((draft) => draft.id);
  const { data: remoteDrafts, error: listError } = await client
    .from('essays')
    .select('id')
    .eq('owner_id', userId);
  if (listError) throw listError;

  const removedIds = (remoteDrafts ?? [])
    .map((draft) => draft.id)
    .filter((id) => !localIds.includes(id));

  if (removedIds.length > 0) {
    const { error } = await client
      .from('essays')
      .delete()
      .in('id', removedIds);
    if (error) throw error;
  }

  return 'synced';
}
