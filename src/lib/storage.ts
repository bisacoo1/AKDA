import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

import type { Draft, EssayFormatting, LocalProfile } from '../types';

const PROFILE_KEY = 'akda.profile.v1';
const DRAFTS_KEY = 'akda.drafts.v1';
const LEARN_PROGRESS_KEY = 'akda.learn-progress.v1';

export async function loadLearnProgress(): Promise<string[]> {
  const saved = await AsyncStorage.getItem(LEARN_PROGRESS_KEY);
  if (!saved) return [];

  const parsed: unknown = JSON.parse(saved);
  if (!Array.isArray(parsed)) throw new Error('Saved learning progress has an invalid format.');

  const lessonIds = parsed.filter((lessonId: unknown): lessonId is string => typeof lessonId === 'string');
  if (lessonIds.length !== parsed.length) throw new Error('Saved learning progress has an invalid format.');

  return lessonIds;
}

export async function saveLearnProgress(completedLessonIds: string[]): Promise<void> {
  await AsyncStorage.setItem(LEARN_PROGRESS_KEY, JSON.stringify(completedLessonIds));
}

export async function loadProfile(): Promise<LocalProfile | null> {
  const saved = await AsyncStorage.getItem(PROFILE_KEY);
  return saved ? (JSON.parse(saved) as LocalProfile) : null;
}

export async function saveProfile(profile: LocalProfile): Promise<void> {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export async function loadDrafts(): Promise<Draft[]> {
  const saved = await AsyncStorage.getItem(DRAFTS_KEY);
  if (!saved) return [];

  const drafts = JSON.parse(saved) as Draft[];
  return drafts.map((draft) => {
    const savedFormatting = draft.formatting as {
      fontFamily?: string;
      fontSize?: number;
      lineHeight?: number;
      lineSpacing?: EssayFormatting['lineSpacing'];
      bold?: boolean;
      italic?: boolean;
    } | undefined;
    const legacyLineHeight = savedFormatting?.lineHeight;
    const legacySpacing = legacyLineHeight ? legacyLineHeight / (savedFormatting?.fontSize ?? 18) : 1.5;
    const fontFamily = savedFormatting?.fontFamily;

    return {
      ...draft,
      finishedAt: draft.finishedAt ?? null,
      formatting: {
        fontFamily: fontFamily === 'Times New Roman' || fontFamily === 'Arial' || fontFamily === 'Calibri'
          || fontFamily === 'Cambria' || fontFamily === 'Garamond'
          ? fontFamily
          : fontFamily === 'Sans'
            ? 'Arial'
            : fontFamily === 'Serif'
              ? 'Times New Roman'
              : 'Georgia',
        fontSize: savedFormatting?.fontSize ?? 18,
        lineSpacing: savedFormatting?.lineSpacing
          ?? (legacySpacing < 1.35 ? 'single' : legacySpacing >= 1.75 ? 'double' : '1.5'),
        bold: savedFormatting?.bold ?? false,
        italic: savedFormatting?.italic ?? false,
      },
    };
  });
}

export async function saveDrafts(drafts: Draft[]): Promise<void> {
  await AsyncStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
}

export function createLocalProfile(): LocalProfile {
  return { deviceId: Crypto.randomUUID(), nickname: '' };
}
