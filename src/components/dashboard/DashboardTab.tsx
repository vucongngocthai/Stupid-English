import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Gift,
  GraduationCap,
  KeyRound,
  Mic,
  PenLine,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { DAILY_QUESTS } from '../../constants/catCamp';
import { GRAMMAR_TOPICS } from '../../constants/grammar';
import { getLevelMeta } from '../../constants/learning';
import { getLocalDateKey } from '../../hooks/useAppState';
import type { ActiveTab, CatCampState, CEFRLevel, UserSettings, UserStats } from '../../types';
import { CatCampScene } from '../cat/CatCampScene';
import { Button3D } from '../common/Button3D';

interface DashboardTabProps {
  settings: UserSettings;
  stats: UserStats;
  camp: CatCampState;
  vocabCount: number;
  dueVocabCount: number;
  completedGrammarCount: number;
  suggestedLevel?: CEFRLevel | null;
  onApplySuggestedLevel: (level: CEFRLevel) => void;
  onPokeCat: () => void;
  onClaimQuest: (questId: string, rewardFish: number, title: string) => void;
  onOpenWardrobe: () => void;
  onNavigate: (tab: ActiveTab, subAction?: string) => void;
  onOpenSettings: () => void;
  onOpenLevelPicker: () => void;
}

const WEEKDAY_LABELS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

function getCurrentWeekDays() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diffToMonday);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const key = getLocalDateKey(d);
    return {
      key,
      label: WEEKDAY_LABELS[d.getDay()],
      dayNum: d.getDate(),
      isToday: key === getLocalDateKey(today),
    };
  });
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  settings,
  stats,
  camp,
  vocabCount,
  dueVocabCount,
  completedGrammarCount,
  suggestedLevel,
  onApplySuggestedLevel,
  onPokeCat,
  onClaimQuest,
  onOpenWardrobe,
  onNavigate,
  onOpenSettings,
  onOpenLevelPicker,
}) => {
  const [nudgeDismissed, setNudgeDismissed] = useState(false);

  const levelMeta = getLevelMeta(settings.level);
  const dailyPct = Math.min(100, Math.round((stats.todayXP / settings.dailyGoalXP) * 100));
  const goalReached = stats.todayXP >= settings.dailyGoalXP;
  const weekDays = getCurrentWeekDays();
  const hasApiKey = Boolean(settings.apiKey.trim());
  const todayKey = getLocalDateKey();
  const claimedToday = camp.claimedQuestDates[todayKey] ?? [];

  const showLevelNudge = Boolean(
    suggestedLevel && suggestedLevel !== settings.level && !nudgeDismissed,
  );

  // Dynamic smart quick-study suggestion
  const quickAction = (() => {
    if (dueVocabCount > 0) {
      return {
        badge: 'Đề xuất kho cá hôm nay',
        title: `Ôn ${dueVocabCount} thẻ Flashcard 3D đến hạn`,
        desc: 'Phủi bụi trí nhớ dài hạn & kiếm thêm XP + Cá khô 🐟 cho bếp súp.',
        cta: 'Lật Flashcard ngay',
        emoji: '🐟',
        tab: 'vocab' as ActiveTab,
        sub: 'flashcards',
      };
    }
    if (completedGrammarCount < 1) {
      return {
        badge: `Ngữ pháp chuẩn ${settings.level} · 0 token`,
        title: 'Thái nhanh 1 bài Ngữ pháp cốt lõi',
        desc: 'Công thức, mẹo nhớ & bẫy người Việt — đọc offline 0 token, nhận thưởng Cá khô!',
        cta: 'Học Ngữ pháp ngay',
        emoji: '🥕',
        tab: 'grammar' as ActiveTab,
        sub: undefined,
      };
    }
    if (stats.speakingTurns < 2) {
      return {
        badge: `Thổi lửa Luyện nói ${settings.level}`,
        title: 'Nhập vai Gọi đồ uống & Chấm phát âm AI',
        desc: 'Nói vào Micro để Gemini chấm phát âm + nghe Mèo cà khịa cực vui.',
        cta: 'Bắt đầu Luyện nói',
        emoji: '🎙️',
        tab: 'speaking' as ActiveTab,
        sub: 'coffee-shop',
      };
    }
    if (stats.essaysReviewed < 1) {
      return {
        badge: `Nêm gia vị Viết ${settings.level}`,
        title: 'Viết 1 đoạn ngắn & Nâng Band cùng AI',
        desc: 'Sửa lỗi chi tiết tiếng Việt, nâng cấp câu tự nhiên và nhận nhận xét từ mèo.',
        cta: 'Luyện viết ngay',
        emoji: '✍️',
        tab: 'writing' as ActiveTab,
        sub: undefined,
      };
    }
    return {
      badge: 'Thử thách 5 câu AI',
      title: 'Làm bài tập trắc nghiệm từ vựng thông minh',
      desc: `Gemini tự sinh 5 câu hỏi sát với kho ${vocabCount} từ đang học của bạn.`,
      cta: 'Tạo bài tập AI ngay',
      emoji: '⚡',
      tab: 'vocab' as ActiveTab,
      sub: 'quiz',
    };
  })();

  const claimableCount = DAILY_QUESTS.filter((q) => {
    const progress = q.getProgress(camp.dailyActivity, stats.todayXP, settings.dailyGoalXP);
    return progress >= q.target && !claimedToday.includes(q.id);
  }).length;

  return (
    <div className="space-y-4 pb-6">
      {/* Missing API Key Banner */}
      {!hasApiKey && (
        <div className="p-3.5 rounded-3xl bg-[#FFF4D6] border-2 border-[#E3BE6E] shadow-[0_3px_0_0_#D8AF5A] flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <KeyRound className="w-5 h-5 text-[#B86E1D] shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-black text-[#4A3425]">Chưa kết nối Gemini API Key</p>
              <p className="text-[#7A593B] font-semibold mt-0.5">
                Ngữ pháp & Flashcard chạy 0 token; nhập Key miễn phí để mở AI Nói/Viết.
              </p>
            </div>
          </div>
          <Button3D variant="amber" size="sm" onClick={onOpenSettings} className="shrink-0">
            Nhập Key
          </Button3D>
        </div>
      )}

      {/* Adaptive Level Nudge */}
      {showLevelNudge && suggestedLevel && (
        <div className="p-3.5 rounded-2xl bg-[#EAF4F8] border-2 border-[#A8CEE0] flex items-center justify-between gap-2.5 text-xs">
          <div className="flex items-start gap-2">
            <TrendingUp className="w-4 h-4 text-[#3B7C9C] shrink-0 mt-0.5" />
            <p className="font-bold text-[#2F4E5E]">
              Bài viết gần nhất ước lượng trình độ{' '}
              <strong className="text-[#236382]">{suggestedLevel}</strong>. Chuyển sang{' '}
              <strong>{suggestedLevel}</strong> luôn không?
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setNudgeDismissed(true)}
              className="px-2 py-1 text-[11px] font-bold text-[#7E6351] hover:text-[#4A3425] cursor-pointer"
            >
              Để sau
            </button>
            <Button3D
              variant="sky"
              size="sm"
              onClick={() => {
                onApplySuggestedLevel(suggestedLevel);
                setNudgeDismissed(true);
              }}
            >
              Đổi {suggestedLevel}
            </Button3D>
          </div>
        </div>
      )}

      {/* CENTERPIECE: Interactive Cats & Soup Forest Clearing + Sassy Cat */}
      <CatCampScene
        settings={settings}
        stats={stats}
        camp={camp}
        dueVocabCount={dueVocabCount}
        completedGrammarCount={completedGrammarCount}
        onPokeCat={onPokeCat}
        onOpenWardrobe={onOpenWardrobe}
        onNavigate={onNavigate}
      />

      {/* Daily Soup Goal Bar + Level Quick Switch */}
      <section className="duo-card p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-black text-[#4A3425] flex items-center gap-1.5">
              <span>🍲</span>
              {goalReached ? 'Nồi súp hôm nay đã chín thơm lừng!' : 'Tiến độ Nồi Súp hôm nay'}
            </p>
            <p className="text-[11px] font-bold text-[#7E6351] mt-0.5">
              Trình độ:{' '}
              <button
                type="button"
                onClick={onOpenLevelPicker}
                className="text-[#5A863D] font-extrabold underline cursor-pointer"
              >
                {settings.level} · {levelMeta.nameVi}
              </button>{' '}
              · Đã nấu {camp.soupBowlsCooked} bát
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FDF0D1] border border-[#E5C681] text-[#8C5315] text-xs font-black shrink-0">
            <Zap className="w-3.5 h-3.5 fill-[#F5C451] text-[#D9822B]" />
            {stats.todayXP}/{settings.dailyGoalXP}
          </span>
        </div>

        <div className="h-3.5 w-full bg-[#F2E7CF] rounded-full overflow-hidden border border-[#DFC9A6] p-0.5">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              goalReached
                ? 'bg-gradient-to-r from-[#F5C451] via-[#E88844] to-[#739E53]'
                : 'bg-gradient-to-r from-[#94BE6F] to-[#6F9A4E]'
            }`}
            style={{ width: `${Math.max(dailyPct, stats.todayXP > 0 ? 8 : 0)}%` }}
          />
        </div>
      </section>

      {/* Daily Quests (Game Missions -> Earn Dried Fish!) */}
      <section className="duo-card p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gift className="w-4 h-4 text-[#D97736]" />
            <h3 className="font-black text-[#4A3425] text-sm">Nhiệm vụ Bếp Súp hôm nay</h3>
          </div>
          {claimableCount > 0 ? (
            <span className="px-2 py-0.5 rounded-full bg-[#FCE2A8] border border-[#DFA94E] text-[#7D4B11] text-[10px] font-black animate-pulse">
              {claimableCount} phần thưởng chờ nhận!
            </span>
          ) : (
            <span className="text-[11px] font-extrabold text-[#8A6D55]">
              {claimedToday.length}/{DAILY_QUESTS.length} đã nhận 🐟
            </span>
          )}
        </div>

        <div className="space-y-2">
          {DAILY_QUESTS.map((quest) => {
            const progress = quest.getProgress(
              camp.dailyActivity,
              stats.todayXP,
              settings.dailyGoalXP,
            );
            const done = progress >= quest.target;
            const claimed = claimedToday.includes(quest.id);

            return (
              <div
                key={quest.id}
                className={`p-2.5 rounded-2xl border-2 flex items-center justify-between gap-2.5 transition-all ${
                  claimed
                    ? 'bg-[#F4F8EC] border-[#C9DEB2] opacity-85'
                    : done
                      ? 'bg-[#FFF5DB] border-[#E5BE6A]'
                      : 'bg-[#FBF5E8] border-[#E7D6B9]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#FFFDF7] border border-[#DFC9A6] flex items-center justify-center text-lg shrink-0">
                    {quest.emoji}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-extrabold leading-snug ${
                        claimed ? 'text-[#5A7D3E] line-through' : 'text-[#4A3425]'
                      }`}
                    >
                      {quest.titleVi}
                    </p>
                    <p className="text-[10px] font-bold text-[#8A6D55] mt-0.5">
                      Tiến độ: {Math.min(progress, quest.target)}/{quest.target} · Thưởng +
                      {quest.rewardFish} 🐟
                    </p>
                  </div>
                </div>

                {claimed ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#E1EFCE] text-[#4E7533] text-[11px] font-black shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Đã nhận
                  </span>
                ) : done ? (
                  <Button3D
                    variant="amber"
                    size="sm"
                    onClick={() => onClaimQuest(quest.id, quest.rewardFish, quest.titleVi)}
                    className="shrink-0"
                  >
                    Nhận +{quest.rewardFish} 🐟
                  </Button3D>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      quest.tab === 'home'
                        ? onNavigate('grammar')
                        : onNavigate(quest.tab, quest.subAction)
                    }
                    className="px-2.5 py-1.5 rounded-xl bg-[#FFFDF7] hover:bg-[#F3E7CE] border-2 border-[#D9C098] text-[#5C4033] text-[11px] font-extrabold shrink-0 cursor-pointer"
                  >
                    Làm →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Study Smart Recommendation */}
      <section className="rounded-3xl bg-gradient-to-br from-[#75A155] via-[#6B964C] to-[#57803D] p-5 text-[#FFFDF7] border-2 border-[#4B7033] shadow-[0_4px_0_0_#44672E] space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 text-[11px] font-extrabold">
            <Sparkles className="w-3.5 h-3.5 fill-[#FFE082] text-[#FFE082]" />
            {quickAction.badge}
          </span>
          <span className="text-2xl">{quickAction.emoji}</span>
        </div>
        <div>
          <h2 className="text-lg font-black leading-snug">{quickAction.title}</h2>
          <p className="text-xs text-[#EEF7E5] mt-1 font-medium leading-relaxed">
            {quickAction.desc}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(quickAction.tab, quickAction.sub)}
          className="w-full py-3 px-4 rounded-2xl bg-[#FFFDF7] text-[#4A3425] hover:bg-[#FDF5E4] font-black text-sm border-2 border-[#DFC9A6] border-b-4 active:translate-y-0.5 active:border-b-2 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{quickAction.cta}</span>
          <ArrowRight className="w-4 h-4 text-[#6B964C]" />
        </button>
      </section>

      {/* Weekly Streak History */}
      <section className="duo-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#E07634] fill-[#F5A74B]" />
            <h3 className="font-black text-[#4A3425] text-sm">Bếp lửa Streak tuần này</h3>
          </div>
          <span className="text-xs font-extrabold text-[#B8591E] bg-[#FDF0DE] px-2.5 py-1 rounded-xl border border-[#EAC59A]">
            {stats.streak} ngày liên tiếp
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {weekDays.map((day) => {
            const xp = stats.weeklyXP[day.key] ?? 0;
            const active = xp > 0;
            return (
              <div key={day.key} className="flex flex-col items-center gap-1">
                <span
                  className={`text-[11px] font-bold ${
                    day.isToday ? 'text-[#5A863D] font-black' : 'text-[#9C826C]'
                  }`}
                >
                  {day.label}
                </span>
                <div
                  className={`w-10 h-10 rounded-2xl border-2 flex items-center justify-center transition-all ${
                    active
                      ? 'bg-gradient-to-b from-[#F4B653] to-[#E27B37] border-[#C96726] text-white shadow-xs'
                      : day.isToday
                        ? 'bg-[#EEF6E4] border-[#739E53] border-dashed text-[#5A863D]'
                        : 'bg-[#F8F0DF] border-[#E3D2B5] text-[#B8A188]'
                  }`}
                >
                  {active ? (
                    <Flame className="w-5 h-5 fill-[#FFE596] text-white" />
                  ) : (
                    <span className="text-xs font-extrabold">{day.dayNum}</span>
                  )}
                </div>
                <span className="text-[10px] font-bold text-[#9C826C]">
                  {active ? `${xp}xp` : '—'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Core Modules Shortcut Grid */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-black uppercase tracking-wider text-[#8F745C] px-1">
          4 Trạm Nấu Súp Tiếng Anh
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('grammar')}
            className="duo-card p-3.5 text-left hover:border-[#8DB46C] transition-all active:translate-y-0.5 cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-[#E8F3DC] text-[#568139] flex items-center justify-center border border-[#C6DFAC]">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#EEF6E4] text-[#4C7331] text-[10px] font-extrabold">
                {completedGrammarCount}/{GRAMMAR_TOPICS.length}
              </span>
            </div>
            <div>
              <p className="font-black text-[#4A3425] text-sm">🥕 Trạm Ngữ pháp</p>
              <p className="text-[11px] text-[#7E6351] font-medium mt-0.5">
                Lý thuyết 0 token & AI Quiz
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('speaking')}
            className="duo-card p-3.5 text-left hover:border-[#7AB1CA] transition-all active:translate-y-0.5 cursor-pointer space-y-2"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#E5F2F7] text-[#3B7C9C] flex items-center justify-center border border-[#BBD9E6]">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <p className="font-black text-[#4A3425] text-sm">🔥 Trạm Luyện nói</p>
              <p className="text-[11px] text-[#7E6351] font-medium mt-0.5">
                Nhập vai & chấm phát âm AI
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('writing')}
            className="duo-card p-3.5 text-left hover:border-[#B699C9] transition-all active:translate-y-0.5 cursor-pointer space-y-2"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#F2EBF8] text-[#755391] flex items-center justify-center border border-[#D8C7E8]">
              <PenLine className="w-5 h-5" />
            </div>
            <div>
              <p className="font-black text-[#4A3425] text-sm">🧂 Trạm Luyện viết</p>
              <p className="text-[11px] text-[#7E6351] font-medium mt-0.5">
                Sửa lỗi chi tiết & nâng Band
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('vocab', 'deck')}
            className="duo-card p-3.5 text-left hover:border-[#DFB065] transition-all active:translate-y-0.5 cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-[#FDF1D6] text-[#B86E1D] flex items-center justify-center border border-[#EDD098]">
                <BookOpen className="w-5 h-5" />
              </div>
              {dueVocabCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#FCE4E6] text-[#C44552] text-[10px] font-extrabold">
                  {dueVocabCount} đến hạn
                </span>
              )}
            </div>
            <div>
              <p className="font-black text-[#4A3425] text-sm">🐟 Kho Từ vựng</p>
              <p className="text-[11px] text-[#7E6351] font-medium mt-0.5">
                {vocabCount} từ · Flashcard · Quét ảnh
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Mini Stats Strip */}
      <section className="duo-card p-4 grid grid-cols-3 divide-x divide-[#EBDCBF] text-center">
        <div>
          <p className="text-lg font-black text-[#3B7C9C]">{stats.speakingTurns}</p>
          <p className="text-[11px] font-bold text-[#7E6351]">Lượt nói</p>
        </div>
        <div>
          <p className="text-lg font-black text-[#755391]">{stats.essaysReviewed}</p>
          <p className="text-[11px] font-bold text-[#7E6351]">Bài viết chấm</p>
        </div>
        <div>
          <p className="text-lg font-black text-[#5A863D] flex items-center justify-center gap-1">
            <CheckCircle2 className="w-4 h-4" />
            {stats.quizzesCompleted}
          </p>
          <p className="text-[11px] font-bold text-[#7E6351]">Bài tập AI</p>
        </div>
      </section>
    </div>
  );
};
