import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  Loader2,
  Send,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import { GRAMMAR_TOPICS } from '../../constants/grammar';
import { CEFR_LEVELS, getLevelMeta } from '../../constants/learning';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import { askGrammarCoach, generateGrammarQuiz } from '../../services/gemini';
import type {
  CatActivityEvent,
  CatIslandPopup,
  CEFRLevel,
  GrammarQuestion,
  GrammarTopic,
  UserSettings,
} from '../../types';
import { Button3D } from '../common/Button3D';
import { SimpleMarkdown } from '../common/SimpleMarkdown';

interface GrammarTabProps {
  settings: UserSettings;
  completedIds: string[];
  onMarkCompleted: (topicId: string) => void;
  onAwardXP: (xp: number, message: string, celebrate?: boolean) => void;
  onCatActivity?: (
    event: CatActivityEvent,
    options?: { extra?: string; badge?: string; accent?: CatIslandPopup['accent'] },
  ) => void;
  onOpenSettings: () => void;
}

export const GrammarTab: React.FC<GrammarTabProps> = ({
  settings,
  completedIds,
  onMarkCompleted,
  onAwardXP,
  onCatActivity,
  onOpenSettings,
}) => {
  const [filterLevel, setFilterLevel] = useState<CEFRLevel | 'ALL'>(settings.level);
  const [selectedTopic, setSelectedTopic] = useState<GrammarTopic | null>(null);

  // AI Practice Quiz State
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<GrammarQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizStreak, setQuizStreak] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  // Quick Ask AI State
  const [askInput, setAskInput] = useState('');
  const [askLoading, setAskLoading] = useState(false);
  const [askAnswer, setAskAnswer] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);

  const tts = useTextToSpeech(settings.ttsRate);

  const filteredTopics = useMemo(() => {
    if (filterLevel === 'ALL') return GRAMMAR_TOPICS;
    return GRAMMAR_TOPICS.filter((t) => t.level === filterLevel);
  }, [filterLevel]);

  const completedPct = Math.round((completedIds.length / GRAMMAR_TOPICS.length) * 100);

  const openTopic = (topic: GrammarTopic) => {
    tts.stop();
    setSelectedTopic(topic);
    setQuizQuestions([]);
    setQuizDone(false);
    setQuizScore(0);
    setQuizStreak(0);
    setQuizIndex(0);
    setQuizSelected(null);
    setQuizChecked(false);
    setAskInput('');
    setAskAnswer(null);
    setError(null);
  };

  const handleStartQuiz = async () => {
    if (!selectedTopic) return;
    if (!settings.apiKey.trim()) {
      setError('Bạn chưa nhập Gemini API Key để tạo bài tập AI. Đọc lý thuyết vẫn miễn phí 0 token nhé!');
      return;
    }
    setError(null);
    setQuizLoading(true);
    setQuizDone(false);
    setQuizScore(0);
    setQuizStreak(0);
    setQuizIndex(0);
    setQuizSelected(null);
    setQuizChecked(false);

    try {
      const qs = await generateGrammarQuiz(
        settings.apiKey,
        settings.model,
        settings.level,
        selectedTopic,
      );
      setQuizQuestions(qs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tạo bài tập ngữ pháp.');
    } finally {
      setQuizLoading(false);
    }
  };

  const handleQuizAction = () => {
    const q = quizQuestions[quizIndex];
    if (!q || quizSelected === null || !selectedTopic) return;

    if (!quizChecked) {
      setQuizChecked(true);
      if (quizSelected === q.correctIndex) {
        setQuizScore((s) => s + 1);
        const nextStreak = quizStreak + 1;
        setQuizStreak(nextStreak);
        if (nextStreak > 0 && nextStreak % 3 === 0) {
          onCatActivity?.('quizCombo', {
            extra: String(nextStreak),
            badge: `Combo x${nextStreak} 🔥`,
          });
        }
      } else {
        setQuizStreak(0);
        onCatActivity?.('quizWrong', { badge: 'Sai mất rồi!' });
      }
      return;
    }

    if (quizIndex + 1 < quizQuestions.length) {
      setQuizIndex((i) => i + 1);
      setQuizSelected(null);
      setQuizChecked(false);
    } else {
      setQuizDone(true);
      onMarkCompleted(selectedTopic.id);
      const xpEarned = Math.max(15, quizScore * 4 + 5);
      onAwardXP(xpEarned, `Luyện ngữ pháp ${selectedTopic.titleEn} (${quizScore}/${quizQuestions.length})`, true);
      const passedWell = quizScore >= Math.ceil(quizQuestions.length * 0.6);
      onCatActivity?.(passedWell ? 'quizFinishHigh' : 'quizFinishLow', {
        extra: `${quizScore}/${quizQuestions.length}`,
        badge: `Xong ${quizScore}/${quizQuestions.length}`,
      });
    }
  };

  const handleAskCoach = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTopic || !askInput.trim() || askLoading) return;
    if (!settings.apiKey.trim()) {
      setError('Bạn cần kết nối Gemini API Key trong Cài đặt để hỏi Gia sư AI nhé!');
      return;
    }

    setError(null);
    setAskLoading(true);
    setAskAnswer(null);
    try {
      const reply = await askGrammarCoach(
        settings.apiKey,
        settings.model,
        settings.level,
        selectedTopic,
        askInput.trim(),
      );
      setAskAnswer(reply);
      onAwardXP(5, 'Hỏi Gia sư Ngữ pháp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể gửi câu hỏi lúc này.');
    } finally {
      setAskLoading(false);
    }
  };

  // VIEW 1: Grammar Roadmap List
  if (!selectedTopic) {
    return (
      <div className="space-y-4 pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-extrabold">
            <GraduationCap className="w-3.5 h-3.5" />
            Ngữ pháp cốt lõi A1–C2 · Đọc offline 0 token
          </div>
          <h1 className="text-2xl font-black text-slate-800">Ngữ pháp không quạu 📘</h1>
          <p className="text-xs text-slate-500 font-medium leading-relaxed">
            Học nhanh công thức, mẹo nhớ và <strong>bẫy người Việt hay mắc</strong> (hoàn toàn không tốn token), chỉ gọi AI khi bạn bấm Luyện tập!
          </p>
        </div>

        {/* Overall Grammar Progress */}
        <div className="duo-card p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-slate-700">Tiến độ chinh phục Ngữ pháp</span>
            <span className="text-teal-600">
              {completedIds.length}/{GRAMMAR_TOPICS.length} bài ({completedPct}%)
            </span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
            <div
              className="h-full bg-gradient-to-r from-teal-400 to-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.max(completedPct, completedIds.length > 0 ? 8 : 0)}%` }}
            />
          </div>
        </div>

        {/* CEFR Level Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setFilterLevel('ALL')}
            className={`px-3 py-1.5 rounded-xl border-2 text-xs font-extrabold shrink-0 cursor-pointer ${
              filterLevel === 'ALL'
                ? 'bg-slate-800 border-slate-900 text-white'
                : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            Tất cả ({GRAMMAR_TOPICS.length})
          </button>
          {CEFR_LEVELS.map((lvl) => {
            const active = filterLevel === lvl.code;
            const isCurrent = settings.level === lvl.code;
            return (
              <button
                key={lvl.code}
                type="button"
                onClick={() => setFilterLevel(lvl.code)}
                className={`px-3 py-1.5 rounded-xl border-2 text-xs font-extrabold shrink-0 cursor-pointer ${
                  active
                    ? 'bg-teal-500 border-teal-600 text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-teal-300'
                }`}
              >
                {lvl.code}
                {isCurrent ? ' ★' : ''}
              </button>
            );
          })}
        </div>

        {/* Topic Cards */}
        <div className="space-y-3">
          {filteredTopics.map((topic) => {
            const done = completedIds.includes(topic.id);
            const lvlMeta = getLevelMeta(topic.level);
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => openTopic(topic)}
                className={`w-full duo-card p-4 text-left transition-all active:translate-y-0.5 cursor-pointer flex items-start gap-3.5 ${
                  done ? 'border-emerald-300 bg-emerald-50/30' : 'hover:border-teal-300'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-2xl shrink-0">
                  {topic.emoji}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-black ${lvlMeta.badgeBg}`}>
                      {topic.level}
                    </span>
                    {done ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-600">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Đã xong
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-slate-400">Đọc ngay →</span>
                    )}
                  </div>
                  <h3 className="font-extrabold text-slate-800 text-sm leading-snug">
                    {topic.titleVi}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium line-clamp-2">{topic.summaryVi}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // VIEW 2: Topic Detail + AI Practice Quiz + Quick Coach
  const currentQuizQ = quizQuestions[quizIndex];
  const isDone = completedIds.includes(selectedTopic.id);
  const topicLevelMeta = getLevelMeta(selectedTopic.level);

  return (
    <div className="space-y-4 pb-6">
      {/* Back Header */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            tts.stop();
            setSelectedTopic(null);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border-2 border-slate-200 hover:bg-slate-50 text-xs font-extrabold text-slate-700 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Danh sách bài
        </button>

        <div className="flex items-center gap-1.5">
          <span className={`px-2.5 py-1 rounded-xl border text-xs font-black ${topicLevelMeta.badgeBg}`}>
            {selectedTopic.level}
          </span>
          {isDone && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-700 text-xs font-extrabold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Đã hoàn thành
            </span>
          )}
        </div>
      </div>

      {/* Topic Title Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-teal-500 to-emerald-600 p-5 text-white shadow-[0_4px_0_0_#0f766e] space-y-1.5">
        <div className="text-3xl">{selectedTopic.emoji}</div>
        <h1 className="text-xl font-black leading-snug">{selectedTopic.titleVi}</h1>
        <p className="text-xs font-bold text-teal-100">{selectedTopic.titleEn}</p>
        <p className="text-xs text-emerald-50 font-medium pt-1 leading-relaxed">
          {selectedTopic.summaryVi}
        </p>
      </section>

      {/* Formula Card */}
      <section className="duo-card p-4 space-y-2.5">
        <h2 className="text-sm font-extrabold text-slate-800">📐 Công thức ghi nhớ nhanh</h2>
        <div className="space-y-2 text-xs">
          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="font-extrabold text-emerald-700">(+) </span>
            <span className="font-bold text-slate-800">{selectedTopic.formula.positive}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200">
            <span className="font-extrabold text-rose-700">(–) </span>
            <span className="font-bold text-slate-800">{selectedTopic.formula.negative}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200">
            <span className="font-extrabold text-sky-700">(?) </span>
            <span className="font-bold text-slate-800">{selectedTopic.formula.question}</span>
          </div>
        </div>
      </section>

      {/* When to use + Memory Tip */}
      <section className="duo-card p-4 space-y-3">
        <h2 className="text-sm font-extrabold text-slate-800">🎯 Khi nào sử dụng?</h2>
        <ul className="space-y-1.5 text-xs text-slate-700 font-medium list-disc pl-4 leading-relaxed">
          {selectedTopic.whenToUseVi.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
        <div className="p-3 rounded-2xl bg-amber-50 border-2 border-amber-200 text-xs text-amber-950 flex items-start gap-2">
          <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-extrabold">Mẹo nhớ siêu tốc: </span>
            <span className="font-medium">{selectedTopic.memoryTipVi}</span>
          </div>
        </div>
      </section>

      {/* Vietnamese Common Trap */}
      <section className="rounded-2xl bg-rose-50/80 border-2 border-rose-200 p-4 space-y-2 text-xs">
        <p className="font-extrabold text-rose-800 text-sm">🪤 Bẫy người Việt hay dính</p>
        <div className="space-y-1.5 bg-white p-3 rounded-xl border border-rose-100">
          <p className="text-rose-600 font-bold">❌ {selectedTopic.commonMistake.wrong}</p>
          <p className="text-emerald-700 font-extrabold">✅ {selectedTopic.commonMistake.right}</p>
        </div>
        <p className="text-slate-700 font-medium leading-relaxed">
          💡 {selectedTopic.commonMistake.whyVi}
        </p>
      </section>

      {/* Bilingual Examples with TTS */}
      <section className="duo-card p-4 space-y-2.5">
        <h2 className="text-sm font-extrabold text-slate-800">🔊 Ví dụ thực tế</h2>
        <div className="space-y-2">
          {selectedTopic.examples.map((ex, idx) => {
            const speaking = tts.speakingId === `g-ex-${selectedTopic.id}-${idx}`;
            return (
              <div
                key={idx}
                className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-2.5"
              >
                <div className="text-xs space-y-0.5">
                  <p className="font-bold text-slate-800 leading-relaxed">{ex.en}</p>
                  <p className="text-slate-500 font-medium">{ex.vi}</p>
                </div>
                <button
                  type="button"
                  onClick={() => tts.speak(ex.en, `g-ex-${selectedTopic.id}-${idx}`)}
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 cursor-pointer ${
                    speaking
                      ? 'bg-emerald-500 text-white'
                      : 'bg-sky-50 text-sky-600 hover:bg-sky-100'
                  }`}
                  title="Nghe phát âm ví dụ"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Error Banner */}
      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-200 text-rose-700 text-xs font-bold flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
          {!settings.apiKey.trim() && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="underline font-extrabold shrink-0 cursor-pointer"
            >
              Cài đặt
            </button>
          )}
        </div>
      )}

      {/* AI 5-Question Grammar Practice */}
      <section className="duo-card p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              Luyện tập thực chiến với AI
            </h2>
            <p className="text-[11px] text-slate-500 font-medium">
              5 câu chia động từ & tìm lỗi sai bám sát bài này
            </p>
          </div>
          {!isDone && (
            <button
              type="button"
              onClick={() => {
                onMarkCompleted(selectedTopic.id);
                onAwardXP(10, `Đã đọc xong ${selectedTopic.titleEn}`);
              }}
              className="text-[11px] font-extrabold text-teal-700 bg-teal-50 px-2.5 py-1.5 rounded-xl border border-teal-200 hover:bg-teal-100 cursor-pointer shrink-0"
            >
              Đánh dấu đã đọc
            </button>
          )}
        </div>

        {quizLoading ? (
          <div className="py-8 flex flex-col items-center justify-center text-center space-y-2">
            <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
            <p className="text-xs font-extrabold text-slate-700">
              Gemini đang soạn 5 câu bài tập cho "{selectedTopic.titleEn}"...
            </p>
          </div>
        ) : quizQuestions.length === 0 ? (
          <Button3D variant="emerald" size="lg" fullWidth onClick={() => void handleStartQuiz()}>
            <Sparkles className="w-5 h-5" />
            Luyện tập 5 câu AI (+20 XP)
          </Button3D>
        ) : quizDone ? (
          <div className="text-center space-y-3 py-2">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-br from-teal-400 to-emerald-500 text-white flex items-center justify-center shadow-sm">
              <Trophy className="w-8 h-8" />
            </div>
            <div>
              <p className="text-lg font-black text-slate-800">
                Hoàn thành: {quizScore}/{quizQuestions.length} câu đúng 🎉
              </p>
              <p className="text-xs text-slate-500 font-medium">
                Bài học này đã được đánh dấu hoàn thành trên lộ trình của bạn!
              </p>
            </div>
            <Button3D variant="sky" size="md" fullWidth onClick={() => void handleStartQuiz()}>
              Tạo 5 câu luyện thêm
            </Button3D>
          </div>
        ) : (
          currentQuizQ && (
            <div className="space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                  <div
                    className="h-full bg-gradient-to-r from-teal-400 to-emerald-500 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.round(
                        ((quizIndex + (quizChecked ? 1 : 0)) / quizQuestions.length) * 100,
                      )}%`,
                    }}
                  />
                </div>
                <span className="text-xs font-extrabold text-slate-500">
                  {quizIndex + 1}/{quizQuestions.length}
                </span>
              </div>

              <span className="inline-block px-2.5 py-0.5 rounded-lg bg-teal-100 text-teal-800 text-[11px] font-extrabold">
                {currentQuizQ.type === 'find-error' ? 'Chọn câu đúng ngữ pháp' : 'Điền dạng đúng'}
              </span>

              <p className="text-sm font-extrabold text-slate-800 leading-relaxed">
                {currentQuizQ.prompt}
              </p>

              <div className="space-y-2">
                {currentQuizQ.options.map((opt, idx) => {
                  const isSelected = quizSelected === idx;
                  const isCorrect = idx === currentQuizQ.correctIndex;
                  let cls = 'bg-white border-slate-200 text-slate-700 hover:border-teal-300';
                  if (quizChecked) {
                    if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                    else if (isSelected) cls = 'bg-rose-50 border-rose-400 text-rose-800';
                    else cls = 'bg-slate-50 border-slate-200 text-slate-400';
                  } else if (isSelected) {
                    cls = 'bg-teal-50 border-teal-500 text-teal-900 ring-2 ring-teal-200';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={quizChecked}
                      onClick={() => setQuizSelected(idx)}
                      className={`w-full text-left p-3 rounded-2xl border-2 border-b-4 font-bold text-xs sm:text-sm transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 text-xs font-extrabold flex items-center justify-center shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </span>
                      {quizChecked && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      )}
                      {quizChecked && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {quizChecked && (
                <div
                  className={`p-3 rounded-2xl border-2 text-xs font-semibold leading-relaxed ${
                    quizSelected === currentQuizQ.correctIndex
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <p className="font-extrabold mb-0.5">
                    {quizSelected === currentQuizQ.correctIndex ? 'Chuẩn không cần chỉnh! 🎉' : 'Giải thích nhanh:'}
                  </p>
                  <p>{currentQuizQ.explanationVi}</p>
                </div>
              )}

              <Button3D
                variant={quizChecked ? 'emerald' : 'sky'}
                size="md"
                fullWidth
                disabled={quizSelected === null}
                onClick={handleQuizAction}
              >
                {quizChecked
                  ? quizIndex + 1 === quizQuestions.length
                    ? 'Hoàn thành & Nhận XP'
                    : 'Câu tiếp theo'
                  : 'Kiểm tra đáp án'}
                <ArrowRight className="w-4 h-4" />
              </Button3D>
            </div>
          )
        )}
      </section>

      {/* Quick Ask AI Tutor */}
      <form onSubmit={handleAskCoach} className="duo-card p-4 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
          <HelpCircle className="w-4 h-4 text-sky-500" />
          Hỏi nhanh Gia sư AI về điểm ngữ pháp này
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={askInput}
            onChange={(e) => setAskInput(e.target.value)}
            disabled={askLoading}
            placeholder="Ví dụ: Khi nào dùng since, khi nào dùng for?"
            className="flex-1 min-w-0 px-3.5 py-2.5 rounded-2xl border-2 border-slate-200 bg-slate-50 focus:bg-white focus:border-sky-400 focus:outline-none text-xs sm:text-sm font-semibold"
          />
          <button
            type="submit"
            disabled={!askInput.trim() || askLoading}
            className="w-11 h-11 rounded-2xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-white border-b-4 border-sky-600 flex items-center justify-center shrink-0 cursor-pointer active:translate-y-0.5"
            aria-label="Gửi câu hỏi"
          >
            {askLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
        {askAnswer && (
          <div className="p-3.5 rounded-2xl bg-sky-50 border-2 border-sky-200 text-xs text-slate-800 font-medium">
            <SimpleMarkdown text={askAnswer} />
          </div>
        )}
      </form>
    </div>
  );
};
