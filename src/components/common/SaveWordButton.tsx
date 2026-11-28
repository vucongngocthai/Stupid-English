import React, { useState } from 'react';
import { BookmarkCheck, BookmarkPlus, Loader2 } from 'lucide-react';
import type { VocabCard } from '../../types';

interface SaveWordButtonProps {
  word: string;
  source: VocabCard['source'];
  contextSentence?: string;
  isSaved: boolean;
  onSave: (
    word: string,
    source: VocabCard['source'],
    context?: string,
  ) => Promise<{ ok: boolean; alreadyExists?: boolean; error?: string }>;
  onError?: (msg: string) => void;
}

export const SaveWordButton: React.FC<SaveWordButtonProps> = ({
  word,
  source,
  contextSentence,
  isSaved,
  onSave,
  onError,
}) => {
  const [loading, setLoading] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const saved = isSaved || justSaved;

  const handleClick = async () => {
    if (saved || loading) return;
    setLoading(true);
    const res = await onSave(word, source, contextSentence);
    setLoading(false);
    if (res.ok) {
      setJustSaved(true);
    } else if (res.error && onError) {
      onError(res.error);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading || saved}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
        saved
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 cursor-default'
          : 'bg-white text-slate-700 border-slate-200 hover:border-sky-400 hover:bg-sky-50 hover:text-sky-700 active:scale-95'
      }`}
      title={saved ? 'Đã lưu vào kho từ vựng' : 'Bấm để Gemini tự động điền IPA & lưu từ'}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-500" />
      ) : saved ? (
        <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600" />
      ) : (
        <BookmarkPlus className="w-3.5 h-3.5 text-sky-500" />
      )}
      <span>{word}</span>
      {!saved && !loading && <span className="text-[10px] text-sky-600 font-extrabold">Lưu từ</span>}
    </button>
  );
};
