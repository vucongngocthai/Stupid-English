import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { DEFAULT_CAT_NAME } from '../constants/catCamp';
import { pickActivityQuip } from '../constants/catDialogue';
import { STARTER_VOCAB } from '../constants/learning';
import { enrichVocabulary } from '../services/gemini';
import type {
  CatActivityEvent,
  CatBreedId,
  CatCampState,
  CatHatId,
  CatIslandPopup,
  CatMood,
  CelebrationToast,
  DailyActivityLog,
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

function emptyDailyActivity(dateKey: string): DailyActivityLog {
  return {
    date: dateKey,
    grammarRead: 0,
    flashcardsReviewed: 0,
    speakingTurns: 0,
    essaysReviewed: 0,
    quizzesDone: 0,
    wordsAdded: 0,
  };
}

const DEFAULT_SETTINGS: UserSettings = {
  apiKey: '',
  model: 'gemini-3.8-flash',
  level: 'B1',
  dailyGoalXP: 50,
  ttsRate: 1,
  autoPlayTTS: true,
  onboardingDone: false,
  catName: DEFAULT_CAT_NAME,
  catSassLevel: 'sassy',
  catIslandEnabled: true,
  fontSize: 'normal',
  boldText: false,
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

const DEFAULT_CAMP: CatCampState = {
  fish: 30, // Starter dried fish so users can try a cute accessory right away
  equippedBreed: 'cheese',
  unlockedBreeds: ['cheese'],
  equippedHat: 'chef',
  unlockedHats: ['none', 'chef'],
  claimedQuestDates: {},
  dailyActivity: emptyDailyActivity(getLocalDateKey()),
  petCount: 0,
  soupBowlsCooked: 0,
  migratedBonusGranted: false,
};

const RETIRED_MODELS = new Set([
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
]);

export function useAppState() {
  // Keep 100% of v1/v2 localStorage keys unchanged so returning users lose ZERO data!
  const [rawSettings, setSettings] = useLocalStorage<UserSettings>(
    'lingospark_settings_v1',
    DEFAULT_SETTINGS,
  );
  const settings = useMemo<UserSettings>(() => {
    const merged: UserSettings = {
      ...DEFAULT_SETTINGS,
      ...rawSettings,
      catName:
        rawSettings.catName === undefined || rawSettings.catName === 'Mèo Súp'
          ? DEFAULT_CAT_NAME
          : rawSettings.catName,
      catSassLevel: rawSettings.catSassLevel ?? 'sassy',
      catIslandEnabled: rawSettings.catIslandEnabled ?? true,
      fontSize: rawSettings.fontSize ?? 'normal',
      boldText: rawSettings.boldText ?? false,
    };
    if (RETIRED_MODELS.has(merged.model)) {
      return { ...merged, model: DEFAULT_SETTINGS.model };
    }
    return merged;
  }, [rawSettings]);

  const [rawStats, setRawStats] = useLocalStorage<UserStats>('lingospark_stats_v1', DEFAULT_STATS);
  const [vocab, setVocab] = useLocalStorage<VocabCard[]>('lingospark_vocab_v1', STARTER_VOCAB);
  const [writingHistory, setWritingHistory] = useLocalStorage<WritingEvaluation[]>(
    'lingospark_writing_v1',
    [],
  );
  const [completedGrammarIds, setCompletedGrammarIds] = useLocalStorage<string[]>(
    'lingospark_grammar_v1',
    [],
  );
  const [rawCamp, setRawCamp] = useLocalStorage<CatCampState>('lingospark_catcamp_v1', DEFAULT_CAMP);
  const [toast, setToast] = useState<CelebrationToast | null>(null);
  const [catIsland, setCatIsland] = useState<CatIslandPopup | null>(null);
  const catIslandTimerRef = useRef<number | null>(null);
  const catIslandCounterRef = useRef(0);

  const todayKey = getLocalDateKey();
  const yesterdayKey = getOffsetDateKey(-1);

  // Sync accessibility display settings (font size + bold high-contrast text) onto <html>
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.dataset.fontScale = settings.fontSize ?? 'normal';
    root.dataset.boldText = settings.boldText ? 'true' : 'false';
  }, [settings.fontSize, settings.boldText]);

  // One-time welcome dried-fish bonus for returning v2.0 learners who already earned XP
  useEffect(() => {
    if (!rawCamp.migratedBonusGranted && rawStats.totalXP > 0) {
      const bonusFish = Math.min(250, Math.max(40, Math.round(rawStats.totalXP * 0.6)));
      setRawCamp((prev) => ({
        ...prev,
        fish: prev.fish + bonusFish,
        soupBowlsCooked: Math.max(prev.soupBowlsCooked, Math.floor(rawStats.totalXP / 50)),
        migratedBonusGranted: true,
      }));
    }
  }, [rawCamp.migratedBonusGranted, rawStats.totalXP, setRawCamp]);

  // Normalize camp daily activity for today rollover
  const camp = useMemo<CatCampState>(() => {
    const normalizedActivity =
      rawCamp.dailyActivity?.date === todayKey
        ? rawCamp.dailyActivity
        : emptyDailyActivity(todayKey);
    return {
      ...DEFAULT_CAMP,
      ...rawCamp,
      unlockedBreeds: rawCamp.unlockedBreeds?.length ? rawCamp.unlockedBreeds : ['cheese'],
      unlockedHats: rawCamp.unlockedHats?.length ? rawCamp.unlockedHats : ['none', 'chef'],
      claimedQuestDates: rawCamp.claimedQuestDates ?? {},
      dailyActivity: normalizedActivity,
    };
  }, [rawCamp, todayKey]);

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
          colors: ['#739E53', '#E88844', '#F5C451', '#F28F97', '#9CC172'],
        });
      } else {
        confetti({
          particleCount: 38,
          spread: 55,
          origin: { y: 0.72 },
          colors: ['#739E53', '#F5C451', '#E88844'],
        });
      }
    } catch {
      // Ignore canvas error on unsupported contexts
    }
  }, []);

  const showToast = useCallback((xp: number, message: string, fish?: number) => {
    const id = Date.now();
    setToast({ id, xp, fish, message });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 2400);
  }, []);

  const dismissCatIsland = useCallback(() => {
    if (catIslandTimerRef.current !== null) {
      window.clearTimeout(catIslandTimerRef.current);
      catIslandTimerRef.current = null;
    }
    setCatIsland(null);
  }, []);

  const showCatIslandMessage = useCallback(
    (payload: {
      mood: CatMood;
      text: string;
      badge?: string;
      accent?: CatIslandPopup['accent'];
      durationMs?: number;
    }) => {
      if (settings.catIslandEnabled === false) return;
      if (catIslandTimerRef.current !== null) {
        window.clearTimeout(catIslandTimerRef.current);
      }
      const id = Date.now() + ++catIslandCounterRef.current;
      setCatIsland({
        id,
        mood: payload.mood,
        text: payload.text,
        badge: payload.badge,
        accent: payload.accent ?? 'warm',
      });
      catIslandTimerRef.current = window.setTimeout(() => {
        setCatIsland((current) => (current?.id === id ? null : current));
        catIslandTimerRef.current = null;
      }, payload.durationMs ?? 3400);
    },
    [settings.catIslandEnabled],
  );

  const triggerCatActivity = useCallback(
    (
      event: CatActivityEvent,
      options?: { extra?: string; badge?: string; accent?: CatIslandPopup['accent'] },
    ) => {
      if (settings.catIslandEnabled === false) return;
      catIslandCounterRef.current += 1;
      const quip = pickActivityQuip(
        event,
        settings.catName,
        settings.catSassLevel,
        options?.extra ?? '',
        Date.now() + catIslandCounterRef.current * 17,
      );
      const defaultAccent: CatIslandPopup['accent'] =
        event === 'quizWrong' || event === 'quizFinishLow' || event === 'pronunciationFail'
          ? 'rose'
          : event === 'flashcardHard'
            ? 'amber'
            : 'emerald';

      showCatIslandMessage({
        mood: quip.mood,
        text: quip.text,
        badge: options?.badge,
        accent: options?.accent ?? defaultAccent,
      });
    },
    [settings.catIslandEnabled, settings.catName, settings.catSassLevel, showCatIslandMessage],
  );

  const updateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      setSettings((prev) => ({ ...DEFAULT_SETTINGS, ...prev, ...patch }));
    },
    [setSettings],
  );

  const bumpDailyActivity = useCallback(
    (patch: Partial<Omit<DailyActivityLog, 'date'>>, fishDelta = 0, soupDelta = 0) => {
      const nowToday = getLocalDateKey();
      setRawCamp((prev) => {
        const base =
          prev.dailyActivity?.date === nowToday
            ? prev.dailyActivity
            : emptyDailyActivity(nowToday);
        return {
          ...prev,
          fish: Math.max(0, (prev.fish ?? 0) + fishDelta),
          soupBowlsCooked: (prev.soupBowlsCooked ?? 0) + soupDelta,
          dailyActivity: {
            date: nowToday,
            grammarRead: base.grammarRead + (patch.grammarRead ?? 0),
            flashcardsReviewed: base.flashcardsReviewed + (patch.flashcardsReviewed ?? 0),
            speakingTurns: base.speakingTurns + (patch.speakingTurns ?? 0),
            essaysReviewed: base.essaysReviewed + (patch.essaysReviewed ?? 0),
            quizzesDone: base.quizzesDone + (patch.quizzesDone ?? 0),
            wordsAdded: base.wordsAdded + (patch.wordsAdded ?? 0),
          },
        };
      });
    },
    [setRawCamp],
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
            prev.lessonsCompleted +
            (options?.activity === 'lesson' || options?.activity === 'quiz' ? 1 : 0),
          speakingTurns: prev.speakingTurns + (options?.activity === 'speaking' ? 1 : 0),
          essaysReviewed: prev.essaysReviewed + (options?.activity === 'writing' ? 1 : 0),
          quizzesCompleted: prev.quizzesCompleted + (options?.activity === 'quiz' ? 1 : 0),
        };
      });

      const earnedFish = Math.max(2, Math.round(xp / 3));
      bumpDailyActivity(
        {
          speakingTurns: options?.activity === 'speaking' ? 1 : 0,
          essaysReviewed: options?.activity === 'writing' ? 1 : 0,
          quizzesDone: options?.activity === 'quiz' ? 1 : 0,
          grammarRead: options?.activity === 'lesson' ? 1 : 0,
        },
        earnedFish,
        hitDailyGoalNow ? 1 : 0,
      );

      if (hitDailyGoalNow) {
        fireConfetti(true);
        showToast(xp, 'Nấu đầy nồi súp hôm nay! 🍲', earnedFish);
      } else {
        if (options?.celebrate) {
          fireConfetti(false);
        }
        showToast(xp, message, earnedFish);
      }
    },
    [bumpDailyActivity, fireConfetti, setRawStats, settings.dailyGoalXP, showToast],
  );

  const pokeCat = useCallback(() => {
    setRawCamp((prev) => ({
      ...prev,
      petCount: (prev.petCount ?? 0) + 1,
    }));
  }, [setRawCamp]);

  const claimDailyQuest = useCallback(
    (questId: string, rewardFish: number, questTitle: string) => {
      const nowToday = getLocalDateKey();
      const alreadyClaimed = (camp.claimedQuestDates[nowToday] ?? []).includes(questId);
      if (alreadyClaimed) return;

      setRawCamp((prev) => {
        const prevTodayList = prev.claimedQuestDates?.[nowToday] ?? [];
        if (prevTodayList.includes(questId)) return prev;
        // Keep only the last 7 days in claimedQuestDates to stay tiny
        const pruned: Record<string, string[]> = { [nowToday]: [...prevTodayList, questId] };
        return {
          ...prev,
          fish: (prev.fish ?? 0) + rewardFish,
          soupBowlsCooked: (prev.soupBowlsCooked ?? 0) + (questId === 'q-soup-goal' ? 1 : 0),
          claimedQuestDates: pruned,
        };
      });

      fireConfetti(questId === 'q-soup-goal');
      showToast(0, `Xong nhiệm vụ: ${questTitle}`, rewardFish);
    },
    [camp.claimedQuestDates, fireConfetti, setRawCamp, showToast],
  );

  const selectOrBuyHat = useCallback(
    (hatId: CatHatId, price: number): { ok: boolean; message?: string } => {
      if (camp.unlockedHats.includes(hatId)) {
        setRawCamp((prev) => ({ ...prev, equippedHat: hatId }));
        return { ok: true, message: 'Đã đổi phụ kiện cho bé mèo!' };
      }
      if (camp.fish < price) {
        return {
          ok: false,
          message: `Còn thiếu ${price - camp.fish} 🐟 Cá khô! Làm nhiệm vụ học bài để kiếm thêm nhé.`,
        };
      }
      setRawCamp((prev) => ({
        ...prev,
        fish: prev.fish - price,
        unlockedHats: prev.unlockedHats.includes(hatId)
          ? prev.unlockedHats
          : [...prev.unlockedHats, hatId],
        equippedHat: hatId,
      }));
      fireConfetti(false);
      return { ok: true, message: 'Mở khóa và đội phụ kiện mới thành công! ✨' };
    },
    [camp.fish, camp.unlockedHats, fireConfetti, setRawCamp],
  );

  const selectOrBuyBreed = useCallback(
    (breedId: CatBreedId, price: number): { ok: boolean; message?: string } => {
      if (camp.unlockedBreeds.includes(breedId)) {
        setRawCamp((prev) => ({ ...prev, equippedBreed: breedId }));
        return { ok: true, message: 'Đã đổi Bếp trưởng khu rừng!' };
      }
      if (camp.fish < price) {
        return {
          ok: false,
          message: `Còn thiếu ${price - camp.fish} 🐟 Cá khô! Học thêm bài để rước bé mèo này về bếp nhé.`,
        };
      }
      setRawCamp((prev) => ({
        ...prev,
        fish: prev.fish - price,
        unlockedBreeds: prev.unlockedBreeds.includes(breedId)
          ? prev.unlockedBreeds
          : [...prev.unlockedBreeds, breedId],
        equippedBreed: breedId,
      }));
      fireConfetti(true);
      return { ok: true, message: 'Chào đón thành viên mèo mới gia nhập Bếp Súp! 🐾🎉' };
    },
    [camp.fish, camp.unlockedBreeds, fireConfetti, setRawCamp],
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
        bumpDailyActivity({ wordsAdded: toAdd.length });
        const xp = Math.min(25, toAdd.length * 5);
        awardXP(
          xp,
          toAdd.length === 1 ? `Đã lưu "${toAdd[0].word}"!` : `Đã lưu ${toAdd.length} từ từ ảnh!`,
          { celebrate: toAdd.length >= 3 },
        );
      }

      return { addedCount: toAdd.length, skippedCount };
    },
    [awardXP, bumpDailyActivity, setVocab, settings.level, vocab],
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
        bumpDailyActivity({ wordsAdded: 1 });
        awardXP(5, `Đã lưu "${newCard.word}"!`);
        return { ok: true, card: newCard };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Không thể tra cứu từ vựng lúc này.',
        };
      }
    },
    [addVocabCard, awardXP, bumpDailyActivity, hasWord, settings.apiKey, settings.level, settings.model],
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
            nextReviewAt = now + 10 * 60 * 1000;
          } else if (rating === 'good') {
            repetitions += 1;
            if (repetitions === 1) intervalDays = 1;
            else if (repetitions === 2) intervalDays = 3;
            else intervalDays = Math.round(intervalDays * easeFactor);
            nextReviewAt = now + intervalDays * DAY_MS;
          } else {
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

      bumpDailyActivity({ flashcardsReviewed: 1 });
      awardXP(rating === 'easy' ? 8 : 5, 'Ôn thẻ từ vựng');
    },
    [awardXP, bumpDailyActivity, setVocab],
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
      setRawCamp({
        ...DEFAULT_CAMP,
        dailyActivity: emptyDailyActivity(getLocalDateKey()),
        migratedBonusGranted: true,
      });
      if (!keepApiKey) {
        setSettings(DEFAULT_SETTINGS);
      }
    },
    [setCompletedGrammarIds, setRawCamp, setRawStats, setSettings, setVocab, setWritingHistory],
  );

  const dueVocabCount = useMemo(() => {
    const now = Date.now();
    return vocab.filter((c) => c.nextReviewAt <= now).length;
  }, [vocab]);

  return {
    settings,
    updateSettings,
    stats,
    camp,
    awardXP,
    fireConfetti,
    pokeCat,
    claimDailyQuest,
    selectOrBuyHat,
    selectOrBuyBreed,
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
    catIsland,
    dismissCatIsland,
    showCatIslandMessage,
    triggerCatActivity,
  };
}
