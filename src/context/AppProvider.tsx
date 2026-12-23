import NetInfo from '@react-native-community/netinfo';
import * as Crypto from 'expo-crypto';
import { AppState } from 'react-native';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { Draft, LocalProfile, SyncStatus } from '../types';
import { createLocalProfile, loadDrafts, loadProfile, saveDrafts, saveProfile } from '../lib/storage';
import { supabase } from '../lib/supabase';
import { syncDrafts } from '../lib/sync';

type AppContextValue = {
  profile: LocalProfile | null;
  drafts: Draft[];
  isReady: boolean;
  error: string | null;
  syncStatus: SyncStatus;
  createDraft: () => Draft;
  updateDraft: (id: string, changes: Partial<Pick<Draft, 'title' | 'content' | 'contentHtml' | 'formatting'>>) => void;
  setDraftFinished: (id: string, finished: boolean) => void;
  deleteDraft: (id: string) => void;
  updateNickname: (nickname: string) => Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: React.PropsWithChildren) {
  const [profile, setProfile] = useState<LocalProfile | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('saved');
  const draftsRef = useRef(drafts);
  const profileRef = useRef(profile);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const [savedProfile, savedDrafts] = await Promise.all([loadProfile(), loadDrafts()]);
        const nextProfile = savedProfile ?? createLocalProfile();
        if (!savedProfile) await saveProfile(nextProfile);
        if (!active) return;
        setProfile(nextProfile);
        setDrafts(savedDrafts);
      } catch (loadError) {
        console.error('Unable to load AKDA data from this device.', loadError);
        if (active) setError('We couldn’t load your saved writing. Please restart AKDA.');
      } finally {
        if (active) setIsReady(true);
      }
    }

    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    draftsRef.current = drafts;
  }, [drafts]);

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  useEffect(() => {
    if (!isReady) return;

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') return;
      void saveDrafts(draftsRef.current).catch((saveError: unknown) => {
        console.error('Unable to flush AKDA drafts before the app was backgrounded.', saveError);
        setSyncStatus('error');
      });
    });

    return () => subscription.remove();
  }, [isReady]);

  useEffect(() => {
    const currentProfile = profile;
    if (!isReady || !currentProfile) return;
    const nickname = currentProfile.nickname;

    let active = true;
    const timer = setTimeout(() => {
      async function persistAndSync() {
        setSyncStatus('saving');
        try {
          await saveDrafts(drafts);
          if (!active) return;
          setSyncStatus('saved');

          if (!supabase) return;
          const network = await NetInfo.fetch();
          if (network.isConnected !== true) {
            setSyncStatus('offline');
            return;
          }

          try {
            const result = await syncDrafts(drafts, nickname);
            if (active && result === 'synced') setSyncStatus('synced');
          } catch (syncError) {
            console.error('AKDA saved drafts locally but could not sync them.', syncError);
            if (active) setSyncStatus('offline');
          }
        } catch (saveError) {
          console.error('Unable to save AKDA drafts on this device.', saveError);
          if (active) setSyncStatus('error');
        }
      }

      void persistAndSync();
    }, 500);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [drafts, isReady, profile]);

  useEffect(() => {
    if (!isReady || !supabase) return;

    const unsubscribe = NetInfo.addEventListener((state) => {
      const currentProfile = profileRef.current;
      if (state.isConnected !== true || !currentProfile) return;
      void syncDrafts(draftsRef.current, currentProfile.nickname)
        .then((result) => {
          if (result === 'synced') setSyncStatus('synced');
        })
        .catch((syncError: unknown) => {
          console.error('AKDA could not sync drafts after reconnecting.', syncError);
          setSyncStatus('offline');
        });
    });

    return unsubscribe;
  }, [isReady]);

  const createDraft = useCallback(() => {
    const draft: Draft = {
      id: Crypto.randomUUID(),
      title: '',
      content: '',
      updatedAt: new Date().toISOString(),
      finishedAt: null,
    };
    setDrafts((current) => [draft, ...current]);
    return draft;
  }, []);

  const updateDraft = useCallback((id: string, changes: Partial<Pick<Draft, 'title' | 'content' | 'contentHtml' | 'formatting'>>) => {
    setDrafts((current) => current.map((draft) => (
      draft.id === id
        ? { ...draft, ...changes, updatedAt: new Date().toISOString() }
        : draft
    )));
  }, []);

  const setDraftFinished = useCallback((id: string, finished: boolean) => {
    const updatedAt = new Date().toISOString();
    setDrafts((current) => current.map((draft) => (
      draft.id === id
        ? { ...draft, finishedAt: finished ? updatedAt : null, updatedAt }
        : draft
    )));
  }, []);

  const deleteDraft = useCallback((id: string) => {
    setDrafts((current) => current.filter((draft) => draft.id !== id));
  }, []);

  const updateNickname = useCallback(async (nickname: string) => {
    if (!profile) return;
    const nextProfile = { ...profile, nickname: nickname.trim() };
    await saveProfile(nextProfile);
    setProfile(nextProfile);
  }, [profile]);

  const value = useMemo(() => ({
    profile,
    drafts,
    isReady,
    error,
    syncStatus,
    createDraft,
    updateDraft,
    setDraftFinished,
    deleteDraft,
    updateNickname,
  }), [
    profile,
    drafts,
    isReady,
    error,
    syncStatus,
    createDraft,
    updateDraft,
    setDraftFinished,
    deleteDraft,
    updateNickname,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider.');
  return context;
}
