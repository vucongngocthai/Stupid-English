import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  GraduationCap,
  KeyRound,
  Mic,
  PenLine,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { GRAMMAR_TOPICS } from '../../constants/grammar';
import { getLevelMeta } from '../../constants/learning';
import { getLocalDateKey } from '../../hooks/useAppState';
import type { ActiveTab, CEFRLevel, UserSettings, UserStats } from '../../types';
import { Button3D } from '../common/Button3D';

interface DashboardTabProps {
  settings: UserSettings;
  stats: UserStats;
  vocabCount: number;
  dueVocabCount: number;
  completedGrammarCount: number;
  suggestedLevel?: CEFRLevel | null;
  onApplySuggestedLevel: (level: CEFRLevel) => void;
  onNavigate: (tab: ActiveTab, subAction?: string) => void;
  onOpenSettings: () => void;
  onOpenLevelPicker: () => void;
}

const WEEKDAY_LABELS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

function getCurrentWeekDays() {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0=Sun, 1=Mon...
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
  vocabCount,
  dueVocabCount,
  completedGrammarCount,
  suggestedLevel,
  onApplySuggestedLevel,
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

  const showLevelNudge = Boolean(suggestedLevel && suggestedLevel !== settings.level && !nudgeDismissed);

  // Dynamic smart quick-study suggestion
  const quickAction = (() => {
    if (dueVocabCount > 0) {
      return {
        badge: 'Đề xuất ôn tập ngay',
        title: `Ôn ${dueVocabCount} thẻ Flashcard 3D đến hạn`,
        desc: 'Củng cố trí nhớ dài hạn bằng lặp lại ngắt quãng & nhận ngay +5 XP/thẻ.',
        cta: 'Học nhanh Flashcard',
        emoji: '🃏',
        tab: 'vocab' as ActiveTab,
        sub: 'flashcards',
      };
    }
    if (completedGrammarCount < 1) {
      return {
        badge: `Ngữ pháp chuẩn ${settings.level} · 0 token`,
        title: 'Nắm nhanh 1 chủ điểm Ngữ pháp cốt lõi',
        desc: 'Đọc công thức, mẹo nhớ & bẫy người Việt hay gặp — không tốn token API!',
        cta: 'Học nhanh Ngữ pháp',
        emoji: '📘',
        tab: 'grammar' as ActiveTab,
        sub: undefined,
      };
    }
    if (stats.speakingTurns < 2) {
      return {
        badge: `Luyện nói chuẩn ${settings.level}`,
        title: 'Nhập vai Gọi đồ uống & Chấm phát âm AI',
        desc: 'Nói trực tiếp vào Micro để Gemini chấm điểm phát âm, ngữ điệu và gợi ý cách nói tự nhiên.',
        cta: 'Học nhanh Luyện nói',
        emoji: '🎙️',
        tab: 'speaking' as ActiveTab,
        sub: 'coffee-shop',
      };
    }
    if (stats.essaysReviewed < 1) {
      return {
        badge: `Nâng cấp viết ${settings.level}`,
        title: 'Viết 1 đoạn ngắn & Nâng Band cùng AI',
        desc: 'Nhận bản sửa lỗi chi tiết tiếng Việt và phiên bản nâng cấp mượt như người bản xứ.',
        cta: 'Học nhanh Luyện viết',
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

  return (
    <div className="space-y-4 pb-6">
      {/* Missing API Key Banner */}
      {!hasApiKey && (
        <div className="p-4 rounded-3xl bg-amber-50 border-2 border-amber-300 shadow-[0_3px_0_0_#fcd34d] flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <KeyRound className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-extrabold text-amber-950">Chưa kết nối Gemini API Key</p>
              <p className="text-amber-800 mt-0.5">
                Nhập khóa miễn phí từ Google AI Studio để kích hoạt gia sư AI.
              </p>
            </div>
          </div>
          <Button3D variant="amber" size="sm" onClick={onOpenSettings} className="shrink-0">
            Nhập Key
          </Button3D>
        </div>
      )}

      {/* Adaptive Level Nudge based on real writing performance (0 extra tokens!) */}
      {showLevelNudge && suggestedLevel && (
        <div className="p-3.5 rounded-2xl bg-sky-50 border-2 border-sky-200 flex items-center justify-between gap-2.5 text-xs">
          <div className="flex items-start gap-2">
            <TrendingUp className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
            <p className="font-semibold text-sky-950">
              Bài viết gần nhất của bạn được ước lượng ở mức{' '}
              <strong className="text-sky-700">{suggestedLevel}</strong>. Muốn chuyển sang{' '}
              <strong>{suggestedLevel}</strong> không?
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setNudgeDismissed(true)}
              className="px-2 py-1 text-[11px] font-bold text-slate-500 hover:text-slate-700 cursor-pointer"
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

      {/* Daily Goal Card */}
      <section className="duo-card p-5 space-y-3.5 relative overflow-hidden">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-600 uppercase tracking-wide">
              <Target className="w-4 h-4" />
              Mục tiêu hôm nay
            </div>
            <h1 className="text-xl font-black text-slate-800 mt-1">
              {goalReached ? 'Xuất sắc! Hoàn thành mục tiêu 🏆' : 'Chào bạn, cùng học thôi! 👋'}
            </h1>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">
              Trình độ hiện tại:{' '}
              <button
                type="button"
                onClick={onOpenLevelPicker}
                className="text-emerald-600 font-extrabold underline cursor-pointer"
              >
                {settings.level} · {levelMeta.nameVi}
              </button>
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-black text-lg shadow-sm shrink-0">
            {dailyPct}%
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-amber-600 inline-flex items-center gap-1">
              <Zap className="w-4 h-4 fill-amber-400 text-amber-500" />
              {stats.todayXP} / {settings.dailyGoalXP} XP
            </span>
            <span className="text-slate-400">
              {goalReached
                ? 'Đã chạm mốc ngày!'
                : `Còn ${Math.max(0, settings.dailyGoalXP - stats.todayXP)} XP nữa`}
            </span>
          </div>
          <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200 p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                goalReached
                  ? 'bg-gradient-to-r from-amber-400 via-emerald-400 to-emerald-500'
                  : 'bg-gradient-to-r from-emerald-400 to-emerald-500'
              }`}
              style={{ width: `${Math.max(dailyPct, stats.todayXP > 0 ? 8 : 0)}%` }}
            />
          </div>
        </div>
      </section>

      {/* Quick Study Smart Recommendation */}
      <section className="rounded-3xl bg-gradient-to-br from-emerald-500 via-emerald-500 to-sky-500 p-5 text-white shadow-[0_4px_0_0_#047857] space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 text-[11px] font-extrabold">
            <Sparkles className="w-3.5 h-3.5 fill-amber-300 text-amber-200" />
            {quickAction.badge}
          </span>
          <span className="text-2xl">{quickAction.emoji}</span>
        </div>
        <div>
          <h2 className="text-lg font-black leading-snug">{quickAction.title}</h2>
          <p className="text-xs text-emerald-50 mt-1 font-medium leading-relaxed">
            {quickAction.desc}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(quickAction.tab, quickAction.sub)}
          className="w-full py-3 px-4 rounded-2xl bg-white text-emerald-700 hover:bg-emerald-50 font-extrabold text-sm border-b-4 border-emerald-200 active:translate-y-0.5 active:border-b-2 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{quickAction.cta}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Weekly Streak History */}
      <section className="duo-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500 fill-orange-400" />
            <h3 className="font-extrabold text-slate-800 text-sm">Chuỗi Streak tuần này</h3>
          </div>
          <span className="text-xs font-extrabold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-xl border border-orange-200">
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
                    day.isToday ? 'text-emerald-600 font-extrabold' : 'text-slate-400'
                  }`}
                >
                  {day.label}
                </span>
                <div
                  className={`w-10 h-10 rounded-2xl border-2 flex items-center justify-center transition-all ${
                    active
                      ? 'bg-gradient-to-b from-amber-400 to-orange-500 border-orange-500 text-white shadow-xs'
                      : day.isToday
                        ? 'bg-emerald-50 border-emerald-400 border-dashed text-emerald-600'
                        : 'bg-slate-50 border-slate-200 text-slate-300'
                  }`}
                >
                  {active ? (
                    <Flame className="w-5 h-5 fill-amber-200 text-white" />
                  ) : (
                    <span className="text-xs font-extrabold">{day.dayNum}</span>
                  )}
                </div>
                <span className="text-[10px] font-bold text-slate-400">
                  {active ? `${xp}xp` : '—'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Core Modules Shortcut Grid */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 px-1">
          Luyện toàn diện cùng Stupid English
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('grammar')}
            className="duo-card p-4 text-left hover:border-teal-300 transition-all active:translate-y-0.5 cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-teal-100 text-teal-600 flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 text-[10px] font-extrabold">
                {completedGrammarCount}/{GRAMMAR_TOPICS.length}
              </span>
            </div>
            <div>
              <p className="font-extrabold text-slate-800 text-sm">Học Ngữ pháp</p>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                Lý thuyết offline & bài tập AI
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('speaking')}
            className="duo-card p-4 text-left hover:border-sky-300 transition-all active:translate-y-0.5 cursor-pointer space-y-2"
          >
            <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-slate-800 text-sm">Luyện nói & Phát âm</p>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                Nhập vai & chấm audio AI
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('writing')}
            className="duo-card p-4 text-left hover:border-violet-300 transition-all active:translate-y-0.5 cursor-pointer space-y-2"
          >
            <div className="w-10 h-10 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center">
              <PenLine className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-slate-800 text-sm">Chấm & Nâng viết</p>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                Sửa lỗi chi tiết & nâng Band
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('vocab', 'deck')}
            className="duo-card p-4 text-left hover:border-amber-300 transition-all active:translate-y-0.5 cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              {dueVocabCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 text-[10px] font-extrabold">
                  {dueVocabCount} đến hạn
                </span>
              )}
            </div>
            <div>
              <p className="font-extrabold text-slate-800 text-sm">Từ vựng & Quét ảnh</p>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                {vocabCount} từ · Flashcard 3D · Camera
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Mini Stats Strip */}
      <section className="duo-card p-4 grid grid-cols-3 divide-x divide-slate-100 text-center">
        <div>
          <p className="text-lg font-black text-sky-600">{stats.speakingTurns}</p>
          <p className="text-[11px] font-bold text-slate-500">Lượt nói</p>
        </div>
        <div>
          <p className="text-lg font-black text-violet-600">{stats.essaysReviewed}</p>
          <p className="text-[11px] font-bold text-slate-500">Bài viết chấm</p>
        </div>
        <div>
          <p className="text-lg font-black text-emerald-600 flex items-center justify-center gap-1">
            <CheckCircle2 className="w-4 h-4" />
            {stats.quizzesCompleted}
          </p>
          <p className="text-[11px] font-bold text-slate-500">Bài tập AI</p>
        </div>
      </section>
    </div>
  );
};
