import React, { useState } from 'react';
import { CheckCircle2, Sparkles, Volume2, X } from 'lucide-react';
import { CEFR_LEVELS } from '../../constants/learning';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import type { CEFRLevel } from '../../types';
import { Button3D } from '../common/Button3D';

interface LevelPickerModalProps {
  isOpen: boolean;
  currentLevel: CEFRLevel;
  ttsRate?: number;
  onClose: () => void;
  onSelectLevel: (level: CEFRLevel) => void;
}

export const LevelPickerModal: React.FC<LevelPickerModalProps> = ({
  isOpen,
  currentLevel,
  ttsRate = 1,
  onClose,
  onSelectLevel,
}) => {
  const [selected, setSelected] = useState<CEFRLevel>(currentLevel);
  const tts = useTextToSpeech(ttsRate);

  React.useEffect(() => {
    if (isOpen) {
      setSelected(currentLevel);
    }
  }, [currentLevel, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#322217]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg bg-[#FFFDF7] rounded-t-3xl sm:rounded-3xl border-2 border-[#C8AC82] max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 bg-[#F6E9CE] border-b-2 border-[#DEC69E] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#E8F3DC] text-[#568139] border border-[#C6DFAC] flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-[#4A3425] text-base leading-tight">
                Chọn trình độ phù hợp (A1 – C2)
              </h2>
              <p className="text-xs text-[#7E6351] font-semibold">
                Đọc thử câu ví dụ mẫu để chọn đúng mức bạn muốn học
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              tts.stop();
              onClose();
            }}
            className="w-8 h-8 rounded-xl bg-[#FFFDF7] hover:bg-[#EFE0C2] border border-[#D9BD91] text-[#6E5340] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto flex-1 space-y-2.5">
          {CEFR_LEVELS.map((lvl) => {
            const active = selected === lvl.code;
            const isSpeaking = tts.speakingId === `lvl-${lvl.code}`;

            return (
              <div
                key={lvl.code}
                role="button"
                tabIndex={0}
                onClick={() => setSelected(lvl.code)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelected(lvl.code);
                  }
                }}
                className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer space-y-2 ${
                  active
                    ? 'bg-emerald-50 border-emerald-500 shadow-[0_3px_0_0_#10b981]'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-xl border text-xs font-black ${lvl.badgeBg}`}
                    >
                      {lvl.code}
                    </span>
                    <span className="text-sm font-extrabold text-slate-800">{lvl.nameVi}</span>
                  </div>
                  {active && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
                </div>

                <p className="text-xs text-slate-600 font-medium leading-relaxed">{lvl.canDoVi}</p>

                <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80 flex items-start justify-between gap-2">
                  <div className="text-xs space-y-0.5">
                    <p className="font-bold text-slate-800">"{lvl.sampleSentenceEn}"</p>
                    <p className="text-[11px] text-slate-500">{lvl.sampleSentenceVi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      tts.speak(lvl.sampleSentenceEn, `lvl-${lvl.code}`);
                    }}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 cursor-pointer ${
                      isSpeaking
                        ? 'bg-emerald-500 text-white'
                        : 'bg-white border border-slate-200 text-sky-600 hover:bg-sky-50'
                    }`}
                    title="Nghe câu mẫu"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t-2 border-slate-100 bg-white">
          <Button3D
            variant="emerald"
            size="lg"
            fullWidth
            onClick={() => {
              tts.stop();
              onSelectLevel(selected);
              onClose();
            }}
          >
            Áp dụng trình độ {selected} ngay 🎯
          </Button3D>
        </div>
      </div>
    </div>
  );
};
