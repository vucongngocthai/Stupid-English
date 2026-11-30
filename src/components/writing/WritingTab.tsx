import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  History,
  Lightbulb,
  Loader2,
  PenLine,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { DEFAULT_CAT_NAME } from '../../constants/catCamp';
import { WRITING_MODES } from '../../constants/learning';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import { evaluateWriting, generateWritingPrompt } from '../../services/gemini';
import type {
  CatBreedId,
  CatHatId,
  CatIslandPopup,
  CatMood,
  UserSettings,
  VocabCard,
  WritingEvaluation,
  WritingMode,
} from '../../types';
import { CatMiniAvatar } from '../cat/CatSprite';
import { Button3D } from '../common/Button3D';
import { SaveWordButton } from '../common/SaveWordButton';

interface WritingTabProps {
  settings: UserSettings;
  catBreed: CatBreedId;
  catHat: CatHatId;
  history: WritingEvaluation[];
  onSaveEvaluation: (evaluation: WritingEvaluation) => void;
  onClearHistory: () => void;
  hasWord: (word: string) => boolean;
  onSaveWord: (
    word: string,
    source: VocabCard['source'],
    context?: string,
  ) => Promise<{ ok: boolean; alreadyExists?: boolean; error?: string }>;
  onCatRoast?: (payload: {
    mood: CatMood;
    text: string;
    badge?: string;
    accent?: CatIslandPopup['accent'];
    durationMs?: number;
  }) => void;
  onAwardXP: (xp: number, message: string, celebrate?: boolean) => void;
  onOpenSettings: () => void;
}

export const WritingTab: React.FC<WritingTabProps> = ({
  settings,
  catBreed,
  catHat,
  history,
  onSaveEvaluation,
  onClearHistory,
  hasWord,
  onSaveWord,
  onCatRoast,
  onAwardXP,
  onOpenSettings,
}) => {
  const [mode, setMode] = useState<WritingMode>('ielts');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [promptLoading, setPromptLoading] = useState(false);
  const [generatedPrompt, setGeneratedPrompt] = useState<{
    topicEn: string;
    guidanceVi: string;
    suggestedWordCount: string;
  } | null>(null);
  const [result, setResult] = useState<WritingEvaluation | null>(null);
  const [selectedNote, setSelectedNote] = useState<{ text: string; noteVi: string } | null>(null);
  const [showAllUpgradeNotes, setShowAllUpgradeNotes] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tts = useTextToSpeech(settings.ttsRate);

  const wordCount = useMemo(() => {
    const trimmed = text.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [text]);

  const activeModeMeta = WRITING_MODES.find((m) => m.id === mode) ?? WRITING_MODES[0];

  const handleGeneratePrompt = async () => {
    if (!settings.apiKey.trim()) {
      setError('Bạn chưa nhập Gemini API Key. Hãy mở Cài đặt để kết nối trước nhé!');
      return;
    }
    setError(null);
    setPromptLoading(true);
    try {
      const prompt = await generateWritingPrompt(
        settings.apiKey,
        settings.model,
        settings.level,
        mode,
      );
      setGeneratedPrompt(prompt);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tạo gợi ý đề bài.');
    } finally {
      setPromptLoading(false);
    }
  };

  const handleEvaluate = async () => {
    if (!settings.apiKey.trim()) {
      setError('Bạn chưa nhập Gemini API Key. Hãy bấm "Cài đặt" để kết nối trước nhé!');
      return;
    }
    if (wordCount < 5) {
      setError('Hãy viết ít nhất 5 từ tiếng Anh để Gemini có thể phân tích & nâng cấp nhé!');
      return;
    }

    setError(null);
    setLoading(true);
    setSelectedNote(null);
    setShowAllUpgradeNotes(false);

    try {
      const evalData = await evaluateWriting(
        settings.apiKey,
        settings.model,
        settings.level,
        mode,
        text.trim(),
        { catName: settings.catName, sassLevel: settings.catSassLevel },
      );

      const fullEval: WritingEvaluation = {
        ...evalData,
        id: `writing-${Date.now()}`,
        createdAt: Date.now(),
        mode,
        level: settings.level,
        originalText: text.trim(),
      };

      setResult(fullEval);
      onSaveEvaluation(fullEval);
      onAwardXP(25, 'Hoàn thành chấm bài viết!', true);
      if (fullEval.catRoastVi) {
        const mood: CatMood =
          fullEval.numericScore >= 80
            ? 'happy'
            : fullEval.numericScore >= 60
              ? 'smug'
              : settings.catSassLevel === 'savage'
                ? 'scream'
                : 'crying_thumb';
        onCatRoast?.({
          mood,
          text: fullEval.catRoastVi,
          badge: fullEval.estimatedScore,
          accent: fullEval.numericScore >= 80 ? 'emerald' : fullEval.numericScore >= 60 ? 'amber' : 'rose',
          durationMs: 4600,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể chấm bài viết lúc này.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyUpgraded = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.upgradedFullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard error
    }
  };

  const improvedNotes = useMemo(
    () => (result?.upgradedSegments ?? []).filter((s) => s.improved && s.noteVi),
    [result],
  );

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-100 text-violet-700 text-xs font-extrabold">
            <PenLine className="w-3.5 h-3.5" />
            Writing Coach · Level {settings.level}
          </div>
          <h1 className="text-2xl font-black text-slate-800 mt-1">Chấm & Nâng cấp bài viết ✍️</h1>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={() => setShowHistory((s) => !s)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border-2 border-slate-200 text-xs font-extrabold text-slate-600 hover:border-violet-300 cursor-pointer shrink-0 mt-1"
          >
            <History className="w-3.5 h-3.5" />
            Lịch sử ({history.length})
          </button>
        )}
      </div>

      {/* Mode Selector */}
      <div className="grid grid-cols-3 gap-2">
        {WRITING_MODES.map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                setGeneratedPrompt(null);
              }}
              className={`p-2.5 rounded-2xl border-2 border-b-4 text-center transition-all cursor-pointer ${
                active
                  ? 'bg-violet-500 border-violet-600 text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-violet-200'
              }`}
            >
              <div className="text-lg leading-none">{m.emoji}</div>
              <div className="text-xs font-extrabold mt-1">{m.labelVi}</div>
            </button>
          );
        })}
      </div>
      <p className="text-xs text-slate-500 font-medium -mt-2 px-1">{activeModeMeta.descVi}</p>

      {/* Optional History Drawer */}
      {showHistory && history.length > 0 && (
        <div className="duo-card p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-extrabold text-slate-700">Bài viết đã chấm gần đây</p>
            <button
              type="button"
              onClick={onClearHistory}
              className="text-[11px] font-bold text-rose-500 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" /> Xóa lịch sử
            </button>
          </div>
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setText(item.originalText);
                  setMode(item.mode);
                  setResult(item);
                  setShowHistory(false);
                }}
                className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-violet-50 border border-slate-200 text-left flex items-center justify-between gap-2 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">{item.originalText}</p>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                    {item.mode.toUpperCase()} · {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-lg bg-violet-100 text-violet-700 text-xs font-extrabold shrink-0">
                  {item.estimatedScore}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* AI Prompt Generator Card */}
      <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-sky-800 inline-flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            Chưa biết viết gì?
          </span>
          <button
            type="button"
            disabled={promptLoading}
            onClick={() => void handleGeneratePrompt()}
            className="text-xs font-extrabold text-sky-700 bg-white px-3 py-1.5 rounded-xl border border-sky-200 hover:bg-sky-100 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {promptLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            Gợi ý đề bài {settings.level}
          </button>
        </div>

        {generatedPrompt && (
          <div className="bg-white rounded-xl p-3 border border-sky-100 space-y-1 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-extrabold text-slate-800">{generatedPrompt.topicEn}</span>
              <span className="px-2 py-0.5 rounded-lg bg-sky-100 text-sky-700 text-[10px] font-extrabold shrink-0">
                {generatedPrompt.suggestedWordCount}
              </span>
            </div>
            <p className="text-slate-600 font-medium">💡 {generatedPrompt.guidanceVi}</p>
          </div>
        )}
      </div>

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

      {/* Writing Textarea */}
      <div className="duo-card p-4 space-y-3">
        <textarea
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={activeModeMeta.placeholder}
          className="w-full resize-none bg-transparent text-sm text-slate-800 font-medium placeholder:text-slate-400 focus:outline-none leading-relaxed"
        />
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
          <span className="font-bold text-slate-400">{wordCount} từ</span>
          {text.trim() && (
            <button
              type="button"
              onClick={() => {
                setText('');
                setResult(null);
              }}
              className="font-bold text-slate-400 hover:text-rose-500 cursor-pointer"
            >
              Xóa nội dung
            </button>
          )}
        </div>
      </div>

      <Button3D
        variant="violet"
        size="lg"
        fullWidth
        disabled={loading || wordCount < 3}
        onClick={() => void handleEvaluate()}
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Gemini đang chấm điểm & nâng Band...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            Chấm & Nâng cấp bài viết (+25 XP)
          </>
        )}
      </Button3D>

      {/* Evaluation Results */}
      {result && (
        <div className="space-y-4 pt-2">
          {/* Score Overview Card */}
          <section className="rounded-3xl bg-gradient-to-br from-violet-600 to-indigo-600 p-5 text-white shadow-[0_4px_0_0_#4c1d95] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-violet-200">
                  Điểm ước lượng ({result.mode.toUpperCase()})
                </p>
                <div className="text-3xl font-black mt-0.5">{result.estimatedScore}</div>
              </div>
              <div className="text-right">
                <span className="inline-block px-3 py-1 rounded-2xl bg-white/20 text-xs font-extrabold">
                  Trình độ ~ {result.cefrEstimate}
                </span>
              </div>
            </div>

            <div className="h-2.5 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-300 rounded-full transition-all duration-700"
                style={{ width: `${Math.min(100, Math.max(10, result.numericScore))}%` }}
              />
            </div>

            <p className="text-xs text-violet-50 font-medium leading-relaxed">{result.summaryVi}</p>

            {result.strengthsVi?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {result.strengthsVi.map((s, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/15 text-[11px] font-bold"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-300 shrink-0" />
                    {s}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Sassy Cat Chef Quick Roast (~15 tokens!) */}
          {result.catRoastVi && (
            <section className="rounded-2xl bg-[#FFF6E2] border-2 border-[#E3C794] shadow-[0_3px_0_0_#D8B77D] p-3.5 flex items-center gap-3 text-xs">
              <CatMiniAvatar
                breed={catBreed}
                hat={catHat}
                mood={
                  settings.catSassLevel === 'gentle'
                    ? 'happy'
                    : result.numericScore >= 80
                      ? 'huh'
                      : result.numericScore < 55
                        ? 'crying_thumb'
                        : 'sideeye'
                }
                size="md"
              />
              <div className="min-w-0">
                <p className="text-[10px] font-black text-[#8A5A2B] uppercase tracking-wider">
                  🐾 {settings.catName || DEFAULT_CAT_NAME}{' '}
                  {settings.catSassLevel === 'gentle'
                    ? 'nhắn nhủ sau khi đọc bài:'
                    : settings.catSassLevel === 'savage'
                      ? 'phán xét bài viết:'
                      : 'chấm bài xong nhận xét:'}
                </p>
                <p className="font-extrabold text-[#4A3425] text-[13px] leading-snug mt-0.5">
                  “{result.catRoastVi}”
                </p>
              </div>
            </section>
          )}

          {/* Grammar & Vocabulary Error List */}
          <section className="duo-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-800 text-sm">
                🔍 Lỗi ngữ pháp & Từ vựng ({result.errors.length})
              </h3>
            </div>

            {result.errors.length === 0 ? (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                Tuyệt vời! Không phát hiện lỗi ngữ pháp rõ rệt nào trong đoạn viết này.
              </div>
            ) : (
              <div className="space-y-2.5">
                {result.errors.map((errItem, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-50 border-2 border-slate-100 space-y-1.5 text-xs"
                  >
                    <span className="inline-block px-2 py-0.5 rounded-lg bg-rose-100 text-rose-700 text-[10px] font-extrabold">
                      {errItem.type}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="line-through text-rose-600 font-bold bg-rose-50 px-1.5 py-0.5 rounded-md">
                        {errItem.original}
                      </span>
                      <span className="text-slate-400 font-bold">→</span>
                      <span className="text-emerald-700 font-extrabold bg-emerald-50 px-1.5 py-0.5 rounded-md">
                        {errItem.correction}
                      </span>
                    </div>
                    <p className="text-slate-600 font-medium leading-relaxed">
                      {errItem.explanationVi}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Band-Upgraded Rewrite with Highlighted Improvements */}
          <section className="duo-card-emerald p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-extrabold text-emerald-900 text-sm flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  Phiên bản viết lại nâng cấp
                </h3>
                <p className="text-[11px] text-emerald-700 font-semibold">
                  Chạm vào các cụm <span className="bg-emerald-200/80 px-1 rounded">tô xanh</span> để xem lý do nâng Band
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => tts.speak(result.upgradedFullText, `upgrade-${result.id}`)}
                  className="w-8 h-8 rounded-xl bg-white border border-emerald-200 text-emerald-700 flex items-center justify-center hover:bg-emerald-50 cursor-pointer"
                  title="Nghe đọc bản nâng cấp"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyUpgraded()}
                  className="w-8 h-8 rounded-xl bg-white border border-emerald-200 text-emerald-700 flex items-center justify-center hover:bg-emerald-50 cursor-pointer"
                  title="Sao chép bản nâng cấp"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border-2 border-emerald-200 text-sm text-slate-800 leading-7 font-medium">
              {result.upgradedSegments?.length > 0 ? (
                result.upgradedSegments.map((seg, idx) =>
                  seg.improved ? (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        seg.noteVi && setSelectedNote({ text: seg.text, noteVi: seg.noteVi })
                      }
                      className="inline bg-emerald-100 hover:bg-emerald-200 text-emerald-950 font-bold border-b-2 border-emerald-400 px-1 py-0.5 rounded-md mx-0.5 transition-colors cursor-pointer text-left"
                      title={seg.noteVi || 'Cụm từ đã nâng cấp'}
                    >
                      {seg.text}
                    </button>
                  ) : (
                    <span key={idx}>{seg.text}</span>
                  ),
                )
              ) : (
                <p>{result.upgradedFullText}</p>
              )}
            </div>

            {selectedNote && (
              <div className="p-3 rounded-2xl bg-amber-50 border-2 border-amber-200 text-xs text-amber-950 space-y-0.5">
                <p className="font-extrabold">✨ Điểm nâng cấp: "{selectedNote.text}"</p>
                <p className="font-medium leading-relaxed">{selectedNote.noteVi}</p>
              </div>
            )}

            {improvedNotes.length > 0 && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowAllUpgradeNotes((v) => !v)}
                  className="text-xs font-extrabold text-emerald-700 inline-flex items-center gap-1 hover:underline cursor-pointer"
                >
                  {showAllUpgradeNotes ? (
                    <>
                      <ChevronUp className="w-4 h-4" /> Ẩn danh sách điểm nâng cấp
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" /> Xem tất cả {improvedNotes.length} chỗ đã cải thiện
                    </>
                  )}
                </button>

                {showAllUpgradeNotes && (
                  <div className="mt-2 space-y-1.5">
                    {improvedNotes.map((seg, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-white border border-emerald-200 text-xs"
                      >
                        <span className="font-extrabold text-emerald-800">{seg.text}</span>
                        <p className="text-slate-600 mt-0.5">{seg.noteVi}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Suggested Vocabulary to Save */}
          {result.suggestedWords?.length > 0 && (
            <section className="duo-card p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
                <BookMarked className="w-4 h-4 text-sky-500" />
                Lưu từ vựng "ăn điểm" từ bài viết này:
              </div>
              <div className="flex flex-wrap gap-2">
                {result.suggestedWords.map((word) => (
                  <SaveWordButton
                    key={word}
                    word={word}
                    source="writing"
                    contextSentence={result.upgradedFullText}
                    isSaved={hasWord(word)}
                    onSave={onSaveWord}
                    onError={(errMsg) => setError(errMsg)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
