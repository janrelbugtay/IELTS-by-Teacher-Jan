import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  adaptGameForBubbleIsland,
  extractCambridgeCourse,
  fetchCachedHamsterCommunityGames,
  fetchLiveHamsterCommunityGames,
  subscribeLiveHamsterCommunityGames,
  sanitizeTextQuizQuestion
} from './hamsterSync';
import type { EslCourseLevel } from '../types';

export interface SyncedHamsterQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  sourceTitle: string;
  isCommunity: true;
}

export type SyncedQuestionsByCourse = Partial<Record<EslCourseLevel, SyncedHamsterQuestion[]>>;

interface SyncSnapshot {
  byCourse: SyncedQuestionsByCourse;
  gameCount: number;
  lastSyncedAt: number | null;
  isSyncing: boolean;
}

const STORAGE_KEY = 'eraverse_hamster_synced_questions_v1';
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

function normalizePromptKey(prompt: string): string {
  return prompt.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function classifyGamesIntoQuestions(games: any[]): {
  byCourse: SyncedQuestionsByCourse;
  gameCount: number;
} {
  const grouped: SyncedQuestionsByCourse = {};
  const seenByCourse: Record<string, Set<string>> = {};
  let validGameCount = 0;

  for (const g of games) {
    if (!g) continue;
    const cam = extractCambridgeCourse(g);
    if (!cam) continue;
    const adapted = adaptGameForBubbleIsland(g);
    if (!adapted.questions || adapted.questions.length === 0) continue;

    const targetLevels: EslCourseLevel[] =
      cam === 'Starters' ? ['Pre-Starter', 'Starter'] : [cam as EslCourseLevel];
    const gameTitle = String(g.topic || g.title || g.name || `${cam} Community`).trim();
    let contributedAny = false;

    for (const lvl of targetLevels) {
      if (!grouped[lvl]) grouped[lvl] = [];
      if (!seenByCourse[lvl]) seenByCourse[lvl] = new Set<string>();
      const seen = seenByCourse[lvl];
      const bucket = grouped[lvl]!;

      adapted.questions.forEach((q, idx) => {
        const clean = sanitizeTextQuizQuestion({
          text: q.text,
          options: q.options,
          answerIndex: q.answerIndex
        });
        if (!clean) return;
        const key = normalizePromptKey(clean.prompt);
        if (!key || seen.has(key)) return;
        seen.add(key);
        bucket.push({
          id: `hamster-${g.id || 'g'}-${lvl}-${idx}`,
          prompt: clean.prompt,
          options: clean.options,
          correctIndex: clean.correctIndex,
          sourceTitle: gameTitle,
          isCommunity: true
        });
        contributedAny = true;
      });
    }

    if (contributedAny) validGameCount += 1;
  }

  return { byCourse: grouped, gameCount: validGameCount };
}

function readPersistedSnapshot(): SyncSnapshot | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SyncSnapshot>;
    if (!parsed || typeof parsed !== 'object' || !parsed.byCourse) return null;
    return {
      byCourse: parsed.byCourse,
      gameCount: typeof parsed.gameCount === 'number' ? parsed.gameCount : 0,
      lastSyncedAt: typeof parsed.lastSyncedAt === 'number' ? parsed.lastSyncedAt : null,
      isSyncing: false
    };
  } catch {
    return null;
  }
}

function persistSnapshot(snapshot: SyncSnapshot) {
  try {
    // Store compact JSON cache so EraVerse opens immediately with the latest hamsterenglish questions
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        byCourse: snapshot.byCourse,
        gameCount: snapshot.gameCount,
        lastSyncedAt: snapshot.lastSyncedAt
      })
    );
  } catch {
    // Ignore storage quota errors cleanly
  }
}

// Singleton live sync store shared across Fishing, Football, Mega Stadium & Classroom Sprint
let currentSnapshot: SyncSnapshot = readPersistedSnapshot() || {
  byCourse: {},
  gameCount: 0,
  lastSyncedAt: null,
  isSyncing: false
};
const listeners = new Set<() => void>();
let autoSyncStarted = false;
let unsubscribeLive: (() => void) | null = null;
let inflightRefresh: Promise<void> | null = null;

function emitSnapshot(next: SyncSnapshot) {
  currentSnapshot = next;
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore subscriber errors
    }
  });
}

function mergeGamesIntoStore(games: any[], persist = true) {
  if (!Array.isArray(games) || games.length === 0) return;
  const { byCourse, gameCount } = classifyGamesIntoQuestions(games);
  const totalQuestions = Object.values(byCourse).reduce((acc, arr) => acc + (arr?.length || 0), 0);
  if (totalQuestions === 0) return;

  const next: SyncSnapshot = {
    byCourse,
    gameCount,
    lastSyncedAt: Date.now(),
    isSyncing: false
  };
  emitSnapshot(next);
  if (persist) persistSnapshot(next);
}

export function refreshHamsterQuestionsNow(): Promise<void> {
  if (inflightRefresh) return inflightRefresh;
  emitSnapshot({ ...currentSnapshot, isSyncing: true });

  inflightRefresh = fetchLiveHamsterCommunityGames()
    .then((res) => {
      const games = Array.isArray(res) ? res : res?.games || [];
      if (games.length > 0) {
        mergeGamesIntoStore(games, true);
      } else {
        emitSnapshot({ ...currentSnapshot, isSyncing: false });
      }
    })
    .catch(() => {
      emitSnapshot({ ...currentSnapshot, isSyncing: false });
    })
    .finally(() => {
      inflightRefresh = null;
    });

  return inflightRefresh;
}

/**
 * Starts automatic real-time question syncing from hamsterenglish.online once per app session.
 * Hydrates cached JSON immediately, fetches live Firestore updates, subscribes via onSnapshot,
 * and silently refreshes on tab focus / periodic interval.
 */
export function startHamsterQuestionAutoSync(): void {
  if (autoSyncStarted) return;
  autoSyncStarted = true;

  // 1. Instant local cache fallback if localStorage is empty
  if (currentSnapshot.gameCount === 0) {
    fetchCachedHamsterCommunityGames()
      .then((cached) => {
        if (cached.games.length > 0 && currentSnapshot.gameCount === 0) {
          mergeGamesIntoStore(cached.games, false);
        }
      })
      .catch(() => {});
  }

  // 2. Live fetch right away
  void refreshHamsterQuestionsNow();

  // 3. Real-time Firestore listener so new hamsterenglish.online questions sync automatically!
  if (!unsubscribeLive) {
    unsubscribeLive = subscribeLiveHamsterCommunityGames((liveGames) => {
      mergeGamesIntoStore(liveGames, true);
    });
  }

  // 4. Silent refresh on tab refocus & periodic backup
  if (typeof window !== 'undefined') {
    window.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        const stale =
          !currentSnapshot.lastSyncedAt || Date.now() - currentSnapshot.lastSyncedAt > 60_000;
        if (stale) void refreshHamsterQuestionsNow();
      }
    });
    window.setInterval(() => {
      if (!document.hidden) {
        void refreshHamsterQuestionsNow();
      }
    }, REFRESH_INTERVAL_MS);
  }
}

export function useAllSyncedHamsterQuestions() {
  const [, forceTick] = useState(0);

  useEffect(() => {
    startHamsterQuestionAutoSync();
    const handleUpdate = () => forceTick((t) => t + 1);
    listeners.add(handleUpdate);
    return () => {
      listeners.delete(handleUpdate);
    };
  }, []);

  const refreshNow = useCallback(() => {
    return refreshHamsterQuestionsNow();
  }, []);

  return {
    byCourse: currentSnapshot.byCourse,
    gameCount: currentSnapshot.gameCount,
    lastSyncedAt: currentSnapshot.lastSyncedAt,
    isSyncing: currentSnapshot.isSyncing,
    refreshNow
  };
}

export function useSyncedHamsterQuestions(course: EslCourseLevel) {
  const all = useAllSyncedHamsterQuestions();
  const questions = useMemo(() => all.byCourse[course] || [], [all.byCourse, course]);
  return {
    questions,
    gameCount: all.gameCount,
    lastSyncedAt: all.lastSyncedAt,
    isSyncing: all.isSyncing,
    refreshNow: all.refreshNow
  };
}
