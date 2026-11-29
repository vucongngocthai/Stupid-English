import { useCallback, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { STARTER_VOCAB } from '../constants/learning';
import { enrichVocabulary } from '../services/gemini';
import type {
  CelebrationToast,
  ExtractedVocabItem,
  SRSRating,
  UserSettings,
  UserStats,
  VocabCard,
  WritingEvaluation,
} from '../types';
import { useLocalStorage } from './useLocalStorage';

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetDateKey(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return getLocalDateKey(d);
}

const DEFAULT_SETTINGS: UserSettings = {
  apiKey: '',
  model: 'gemini-3.8-flash',
  level: 'B1',
  dailyGoalXP: 50,
  ttsRate: 1,
  autoPlayTTS: true,
  onboardingDone: false,
};

const DEFAULT_STATS: UserStats = {
  totalXP: 0,
  todayXP: 0,
  streak: 0,
  lastActiveDate: null,
  weeklyXP: {},
  lessonsCompleted: 0,
  speakingTurns: 0,
  essaysReviewed: 0,
  quizzesCompleted: 0,
};

const RETIRED_MODELS = new Set([
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
]);

export function useAppState() {
  const [rawSettings, setSettings] = useLocalStorage<UserSettings>('lingospark_settings_v1', DEFAULT_SETTINGS);
  const settings = useMemo<UserSettings>(() => {
    if (RETIRED_MODELS.has(rawSettings.model)) {
      return { ...rawSettings, model: DEFAULT_SETTINGS.model };
    }
    return rawSettings;
  }, [rawSettings]);
  const [rawStats, setRawStats] = useLocalStorage<UserStats>('lingospark_stats_v1', DEFAULT_STATS);
  const [vocab, setVocab] = useLocalStorage<VocabCard[]>('lingospark_vocab_v1', STARTER_VOCAB);
  const [writingHistory, setWritingHistory] = useLocalStorage<WritingEvaluation[]>('lingospark_writing_v1', []);
  const [completedGrammarIds, setCompletedGrammarIds] = useLocalStorage<string[]>('lingospark_grammar_v1', []);
  const [toast, setToast] = useState<CelebrationToast | null>(null);

  const todayKey = getLocalDateKey();
  const yesterdayKey = getOffsetDateKey(-1);

  // Compute live display stats accounting for day rollover
  const stats = useMemo<UserStats>(() => {
    const isToday = rawStats.lastActiveDate === todayKey;
    const isActiveStreak = isToday || rawStats.lastActiveDate === yesterdayKey;
    return {
      ...rawStats,
      todayXP: isToday ? rawStats.todayXP : 0,
      streak: isActiveStreak ? rawStats.streak : 0,
    };
  }, [rawStats, todayKey, yesterdayKey]);

  const fireConfetti = useCallback((big = false) => {
    try {
      if (big) {
        confetti({
          particleCount: 85,
          spread: 75,
          origin: { y: 0.65 },
          colors: ['#10b981', '#0ea5e9', '#f59e0b', '#fbbf24', '#34d399'],
        });
      } else {
        confetti({
          particleCount: 38,
          spread: 55,
          origin: { y: 0.72 },
          colors: ['#10b981', '#38bdf8', '#fbbf24'],
        });
      }
    } catch {
      // Ignore canvas error on unsupported contexts
    }
  }, []);

  const showToast = useCallback((xp: number, message: string) => {
    const id = Date.now();
    setToast({ id, xp, message });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 2400);
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
    },
    [setSettings],
  );

  const awardXP = useCallback(
    (
      xp: number,
      message: string,
      options?: {
        celebrate?: boolean;
        activity?: 'speaking' | 'writing' | 'quiz' | 'lesson';
      },
    ) => {
      const nowToday = getLocalDateKey();
      const nowYesterday = getOffsetDateKey(-1);

      let hitDailyGoalNow = false;

      setRawStats((prev) => {
        const wasToday = prev.lastActiveDate === nowToday;
        const wasYesterday = prev.lastActiveDate === nowYesterday;
        const prevTodayXP = wasToday ? prev.todayXP : 0;
        const nextTodayXP = prevTodayXP + xp;

        if (prevTodayXP < settings.dailyGoalXP && nextTodayXP >= settings.dailyGoalXP) {
          hitDailyGoalNow = true;
        }

        const nextStreak = wasToday
          ? Math.max(prev.streak, 1)
          : wasYesterday
            ? prev.streak + 1
            : 1;

        const nextWeekly = {
          ...prev.weeklyXP,
          [nowToday]: (prev.weeklyXP[nowToday] ?? 0) + xp,
        };

        return {
          ...prev,
          totalXP: prev.totalXP + xp,
          todayXP: nextTodayXP,
          streak: nextStreak,
          lastActiveDate: nowToday,
          weeklyXP: nextWeekly,
          lessonsCompleted:
            prev.lessonsCompleted + (options?.activity === 'lesson' || options?.activity === 'quiz' ? 1 : 0),
          speakingTurns: prev.speakingTurns + (options?.activity === 'speaking' ? 1 : 0),
          essaysReviewed: prev.essaysReviewed + (options?.activity === 'writing' ? 1 : 0),
          quizzesCompleted: prev.quizzesCompleted + (options?.activity === 'quiz' ? 1 : 0),
        };
      });

      if (hitDailyGoalNow) {
        fireConfetti(true);
        showToast(xp, 'Hoàn thành mục tiêu ngày! 🎉');
      } else {
        if (options?.celebrate) {
          fireConfetti(false);
        }
        showToast(xp, message);
      }
    },
    [fireConfetti, setRawStats, settings.dailyGoalXP, showToast],
  );

  const hasWord = useCallback(
    (word: string) => {
      const normalized = word.trim().toLowerCase();
      return vocab.some((c) => c.word.trim().toLowerCase() === normalized);
    },
    [vocab],
  );

  const addVocabCard = useCallback(
    (card: VocabCard) => {
      setVocab((prev) => {
        if (prev.some((c) => c.word.trim().toLowerCase() === card.word.trim().toLowerCase())) {
          return prev;
        }
        return [card, ...prev];
      });
    },
    [setVocab],
  );

  const addBulkVocabCards = useCallback(
    (
      items: ExtractedVocabItem[],
      source: VocabCard['source'],
    ): { addedCount: number; skippedCount: number } => {
      const existing = new Set(vocab.map((c) => c.word.trim().toLowerCase()));
      const now = Date.now();
      const toAdd: VocabCard[] = [];
      let skippedCount = 0;

      for (const item of items) {
        const key = item.word.trim().toLowerCase();
        if (!key || existing.has(key)) {
          skippedCount += 1;
          continue;
        }
        existing.add(key);
        toAdd.push({
          id: `vocab-${now}-${Math.random().toString(36).slice(2, 7)}`,
          word: item.word.trim(),
          partOfSpeech: item.partOfSpeech,
          ipa: item.ipa,
          meaningVi: item.meaningVi,
          exampleEn: item.exampleEn,
          exampleVi: item.exampleVi,
          level: settings.level,
          source,
          createdAt: now,
          repetitions: 0,
          intervalDays: 0,
          easeFactor: 2.5,
          nextReviewAt: now,
        });
      }

      if (toAdd.length > 0) {
        setVocab((prev) => [...toAdd, ...prev]);
        const xp = Math.min(25, toAdd.length * 5);
        awardXP(
          xp,
          toAdd.length === 1 ? `Đã lưu "${toAdd[0].word}"!` : `Đã lưu ${toAdd.length} từ từ ảnh!`,
          { celebrate: toAdd.length >= 3 },
        );
      }

      return { addedCount: toAdd.length, skippedCount };
    },
    [awardXP, setVocab, settings.level, vocab],
  );

  const markGrammarCompleted = useCallback(
    (topicId: string) => {
      setCompletedGrammarIds((prev) => (prev.includes(topicId) ? prev : [...prev, topicId]));
    },
    [setCompletedGrammarIds],
  );

  const saveWordWithAI = useCallback(
    async (
      word: string,
      source: VocabCard['source'],
      contextSentence?: string,
    ): Promise<{ ok: boolean; alreadyExists?: boolean; card?: VocabCard; error?: string }> => {
      const cleaned = word.trim();
      if (!cleaned) return { ok: false, error: 'Vui lòng nhập từ vựng.' };

      if (hasWord(cleaned)) {
        return { ok: true, alreadyExists: true };
      }

      try {
        const enriched = await enrichVocabulary(
          settings.apiKey,
          settings.model,
          settings.level,
          cleaned,
          contextSentence,
        );

        const newCard: VocabCard = {
          id: `vocab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          word: enriched.word || cleaned,
          partOfSpeech: enriched.partOfSpeech,
          ipa: enriched.ipa,
          meaningVi: enriched.meaningVi,
          exampleEn: enriched.exampleEn,
          exampleVi: enriched.exampleVi,
          level: settings.level,
          source,
          createdAt: Date.now(),
          repetitions: 0,
          intervalDays: 0,
          easeFactor: 2.5,
          nextReviewAt: Date.now(),
        };

        addVocabCard(newCard);
        awardXP(5, `Đã lưu "${newCard.word}"!`);
        return { ok: true, card: newCard };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Không thể tra cứu từ vựng lúc này.',
        };
      }
    },
    [addVocabCard, awardXP, hasWord, settings.apiKey, settings.level, settings.model],
  );

  const deleteVocabCard = useCallback(
    (id: string) => {
      setVocab((prev) => prev.filter((c) => c.id !== id));
    },
    [setVocab],
  );

  const reviewVocabCard = useCallback(
    (id: string, rating: SRSRating) => {
      const now = Date.now();
      const DAY_MS = 24 * 60 * 60 * 1000;

      setVocab((prev) =>
        prev.map((card) => {
          if (card.id !== id) return card;

          let repetitions = card.repetitions;
          let intervalDays = card.intervalDays;
          let easeFactor = card.easeFactor || 2.5;
          let nextReviewAt = now;

          if (rating === 'hard') {
            repetitions = 0;
            intervalDays = 0;
            easeFactor = Math.max(1.3, easeFactor - 0.2);
            // Review again in 10 minutes
            nextReviewAt = now + 10 * 60 * 1000;
          } else if (rating === 'good') {
            repetitions += 1;
            if (repetitions === 1) intervalDays = 1;
            else if (repetitions === 2) intervalDays = 3;
            else intervalDays = Math.round(intervalDays * easeFactor);
            nextReviewAt = now + intervalDays * DAY_MS;
          } else {
            // easy
            repetitions += 1;
            easeFactor = Math.min(3.0, easeFactor + 0.15);
            if (repetitions === 1) intervalDays = 4;
            else intervalDays = Math.round(Math.max(intervalDays, 3) * easeFactor * 1.3);
            nextReviewAt = now + intervalDays * DAY_MS;
          }

          return {
            ...card,
            repetitions,
            intervalDays,
            easeFactor,
            nextReviewAt,
            lastRating: rating,
          };
        }),
      );

      awardXP(rating === 'easy' ? 8 : 5, 'Ôn thẻ từ vựng');
    },
    [awardXP, setVocab],
  );

  const addWritingEvaluation = useCallback(
    (evaluation: WritingEvaluation) => {
      setWritingHistory((prev) => [evaluation, ...prev].slice(0, 15));
    },
    [setWritingHistory],
  );

  const clearWritingHistory = useCallback(() => {
    setWritingHistory([]);
  }, [setWritingHistory]);

  const resetProgress = useCallback(
    (keepApiKey = true) => {
      setRawStats(DEFAULT_STATS);
      setVocab(STARTER_VOCAB);
      setWritingHistory([]);
      setCompletedGrammarIds([]);
      if (!keepApiKey) {
        setSettings(DEFAULT_SETTINGS);
      }
    },
    [setCompletedGrammarIds, setRawStats, setSettings, setVocab, setWritingHistory],
  );

  const dueVocabCount = useMemo(() => {
    const now = Date.now();
    return vocab.filter((c) => c.nextReviewAt <= now).length;
  }, [vocab]);

  return {
    settings,
    updateSettings,
    stats,
    awardXP,
    fireConfetti,
    vocab,
    dueVocabCount,
    hasWord,
    addVocabCard,
    addBulkVocabCards,
    saveWordWithAI,
    deleteVocabCard,
    reviewVocabCard,
    writingHistory,
    addWritingEvaluation,
    clearWritingHistory,
    completedGrammarIds,
    markGrammarCompleted,
    resetProgress,
    toast,
  };
}
