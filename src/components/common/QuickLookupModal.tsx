import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  ClipboardPaste,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import { enrichVocabulary, type EnrichedVocabData } from '../../services/gemini';
import type { ExtractedVocabItem, UserSettings, VocabCard } from '../../types';
import { Button3D } from './Button3D';

export interface QuickLookupRequest {
  word?: string;
  contextSentence?: string;
  source?: VocabCard['source'];
}

interface QuickLookupModalProps {
  isOpen: boolean;
  initialRequest: QuickLookupRequest | null;
  settings: UserSettings;
  vocab: VocabCard[];
  hasWord: (word: string) => boolean;
  onAddBulkWords: (
    items: ExtractedVocabItem[],
    source: VocabCard['source'],
  ) => { addedCount: number; skippedCount: number };
  onClose: () => void;
  onOpenSettings: () => void;
}

export const QuickLookupModal: React.FC<QuickLookupModalProps> = ({
  isOpen,
  initialRequest,
  settings,
  vocab,
  hasWord,
  onAddBulkWords,
  onClose,
  onOpenSettings,
}) => {
  const [query, setQuery] = useState('');
  const [contextSentence, setContextSentence] = useState<string | undefined>(undefined);
  const [source, setSource] = useState<VocabCard['source']>('manual');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localMatch, setLocalMatch] = useState<VocabCard | null>(null);
  const [aiResult, setAiResult] = useState<EnrichedVocabData | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const tts = useTextToSpeech(settings.ttsRate);

  const runLookup = async (rawTerm: string, ctx?: string) => {
    const cleaned = rawTerm.trim().replace(/^["'.,!?;:()]+|["'.,!?;:()]+$/g, '');
    if (!cleaned) return;

    setError(null);
    setJustSaved(false);
    setAiResult(null);

    // 1. Check user's local vocabulary deck first (0 tokens, instant!)
    const foundLocal = vocab.find(
      (c) => c.word.trim().toLowerCase() === cleaned.toLowerCase(),
    );
    if (foundLocal) {
      setLocalMatch(foundLocal);
      return;
    }
    setLocalMatch(null);

    if (!settings.apiKey.trim()) {
      setError('Chưa có Gemini API Key. Hãy mở Cài đặt để nhập Key miễn phí trước nhé!');
      return;
    }

    setLoading(true);
    try {
      const enriched = await enrichVocabulary(
        settings.apiKey,
        settings.model,
        settings.level,
        cleaned,
        ctx,
      );
      setAiResult(enriched);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tra từ lúc này.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setJustSaved(false);

    const reqWord = initialRequest?.word?.trim() ?? '';
    const reqCtx = initialRequest?.contextSentence;
    const reqSource = initialRequest?.source ?? 'manual';

    setContextSentence(reqCtx);
    setSource(reqSource);

    if (reqWord) {
      setQuery(reqWord);
      void runLookup(reqWord, reqCtx);
    } else {
      setQuery('');
      setLocalMatch(null);
      setAiResult(null);
      window.setTimeout(() => inputRef.current?.focus(), 80);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialRequest]);

  if (!isOpen) return null;

  const handlePasteClipboard = async () => {
    try {
      const clip = (await navigator.clipboard.readText()).trim();
      if (clip) {
        const shortClip = clip.slice(0, 60);
        setQuery(shortClip);
        void runLookup(shortClip, contextSentence);
      }
    } catch {
      setError('Trình duyệt chặn đọc Clipboard tự động — bạn chạm giữ vào ô tìm kiếm để Dán nhé!');
    }
  };

  const handleSaveAiResult = () => {
    if (!aiResult) return;
    if (hasWord(aiResult.word)) {
      setJustSaved(true);
      return;
    }
    onAddBulkWords([aiResult], source);
    setJustSaved(true);
  };

  const activeData = localMatch ?? aiResult;
  const alreadyInDeck = activeData ? hasWord(activeData.word) || justSaved : false;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2E1F14]/45 backdrop-blur-[2px] flex justify-end"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[min(92vw,375px)] h-full bg-[#FFFDF7] border-l-2 border-[#D4B88E] shadow-2xl flex flex-col animate-drawer-slide-in pt-safe pb-safe"
      >
        {/* Header */}
        <div className="px-4 py-3.5 bg-[#F6E9CE] border-b-2 border-[#DEC69E] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#739E53] text-white flex items-center justify-center shadow-xs">
              <Search className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-[#4A3425] leading-tight">Tra từ nhanh</h3>
              <p className="text-[11px] text-[#7E6351] font-semibold">
                Không làm mất bài tập đang làm
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng Tra từ nhanh"
            className="w-8 h-8 rounded-xl bg-[#FFFDF7] hover:bg-[#EFE0C2] border border-[#D9BD91] text-[#6E5340] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 border-b border-[#EFE1C6] space-y-2.5 bg-[#FBF6EA]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runLookup(query, contextSentence);
            }}
            className="flex items-center gap-1.5"
          >
            <div className="relative flex-1 min-w-0">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nhập hoặc dán từ cần tra..."
                className="w-full pl-3 pr-8 py-2.5 rounded-xl border-2 border-[#DEC9A6] focus:border-[#739E53] focus:outline-none text-sm font-bold bg-white text-[#4A3425]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setLocalMatch(null);
                    setAiResult(null);
                    setError(null);
                    inputRef.current?.focus();
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#9A8168] hover:text-[#4A3425] p-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <Button3D
              type="submit"
              variant="emerald"
              size="sm"
              disabled={loading || !query.trim()}
              className="shrink-0"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Tra'}
            </Button3D>
          </form>

          <div className="flex items-center justify-between gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => void handlePasteClipboard()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#DEC9A6] text-[#6E5340] font-bold hover:bg-[#F5E7CA] cursor-pointer"
            >
              <ClipboardPaste className="w-3 h-3 text-[#739E53]" />
              Dán từ vừa copy
            </button>
            <span className="text-[#8E735E] font-semibold">Mẹo: bôi đen từ trước khi bấm Tra</span>
          </div>
        </div>

        {/* Result Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 border-2 border-rose-200 text-xs font-bold text-rose-700 space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              {!settings.apiKey.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSettings();
                  }}
                  className="underline font-extrabold text-rose-800 cursor-pointer"
                >
                  Mở Cài đặt nhập API Key →
                </button>
              )}
            </div>
          )}

          {loading && (
            <div className="p-6 rounded-2xl bg-[#FBF4E4] border-2 border-[#E2CCA6] flex flex-col items-center gap-2 text-center">
              <Loader2 className="w-6 h-6 text-[#739E53] animate-spin" />
              <p className="text-xs font-extrabold text-[#5C4033]">
                Đang tra IPA, nghĩa Việt & ví dụ chuẩn {settings.level}...
              </p>
            </div>
          )}

          {!loading && activeData && (
            <div className="duo-card p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h4 className="text-xl font-black text-[#4A3425] break-words">
                      {activeData.word}
                    </h4>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-lg bg-[#F4E7CE] text-[#6E5340]">
                      {activeData.partOfSpeech}
                    </span>
                  </div>
                  <p className="text-xs font-mono font-bold text-sky-600 mt-0.5">
                    {activeData.ipa}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => tts.speak(activeData.word, `ql-word-${activeData.word}`, 0.9)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                    tts.speakingId === `ql-word-${activeData.word}`
                      ? 'bg-[#739E53] text-white'
                      : 'bg-[#EEF6E4] text-[#568139] border border-[#C8DFB0]'
                  }`}
                  title="Nghe phát âm từ"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>

              {localMatch && (
                <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#568139] bg-[#EEF6E4] px-2.5 py-1 rounded-full">
                  <BookOpen className="w-3 h-3" /> Đã có sẵn trong Kho từ của bạn (0 token)
                </div>
              )}

              <div className="p-3 rounded-xl bg-[#FDF6E6] border border-[#E2CCA6]">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#8A6A4A]">
                  Nghĩa tiếng Việt
                </p>
                <p className="text-sm font-black text-[#4A3425] mt-0.5">{activeData.meaningVi}</p>
              </div>

              <div className="p-3 rounded-xl bg-white border border-[#E6D6B8] space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-[#4A3425] leading-relaxed">
                    "{activeData.exampleEn}"
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      tts.speak(activeData.exampleEn, `ql-ex-${activeData.word}`, settings.ttsRate)
                    }
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 cursor-pointer ${
                      tts.speakingId === `ql-ex-${activeData.word}`
                        ? 'bg-sky-500 text-white'
                        : 'bg-sky-50 text-sky-600 hover:bg-sky-100'
                    }`}
                    title="Nghe đọc câu ví dụ"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[11px] text-[#7E6351] font-medium">→ {activeData.exampleVi}</p>
              </div>

              {aiResult && (
                <Button3D
                  variant={alreadyInDeck ? 'outline' : 'emerald'}
                  fullWidth
                  size="sm"
                  disabled={alreadyInDeck}
                  onClick={handleSaveAiResult}
                >
                  {alreadyInDeck ? (
                    <>
                      <Check className="w-4 h-4 text-[#568139]" /> Đã lưu vào Kho từ vựng
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" /> Lưu vào Kho (0 thêm token)
                    </>
                  )}
                </Button3D>
              )}
            </div>
          )}

          {!loading && !activeData && !error && (
            <div className="p-5 rounded-2xl bg-[#FBF6EA] border-2 border-dashed border-[#DFC7A0] text-center space-y-2">
              <Sparkles className="w-7 h-7 text-[#C89336] mx-auto" />
              <p className="text-xs font-extrabold text-[#5C4033]">
                Gặp từ lạ giữa bài Quiz hay đoạn chat?
              </p>
              <p className="text-[11px] text-[#7E6351] font-medium leading-relaxed">
                Bôi đen từ hoặc gõ vào ô trên để tra nghĩa, nghe phát âm và lưu thẳng vào Kho từ vựng mà <strong>không bị thoát bài đang làm</strong>.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
