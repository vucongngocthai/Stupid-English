import React from 'react';
import { X } from 'lucide-react';
import { DEFAULT_CAT_NAME } from '../../constants/catCamp';
import type { CatBreedId, CatHatId, CatIslandPopup } from '../../types';
import { CatSprite } from './CatSprite';

interface CatIslandToastProps {
  popup: CatIslandPopup | null;
  catName?: string;
  breed: CatBreedId;
  hat: CatHatId;
  onDismiss: () => void;
}

const ACCENT_RING: Record<NonNullable<CatIslandPopup['accent']>, string> = {
  warm: 'border-[#D9A760]/80 shadow-[0_10px_28px_-6px_rgba(44,30,21,0.55)]',
  emerald: 'border-[#7FB85B]/90 shadow-[0_10px_28px_-6px_rgba(61,105,36,0.48)]',
  rose: 'border-[#EB7A82]/90 shadow-[0_10px_28px_-6px_rgba(148,45,56,0.48)]',
  amber: 'border-[#F2B749]/90 shadow-[0_10px_28px_-6px_rgba(138,84,22,0.48)]',
};

const BADGE_STYLE: Record<NonNullable<CatIslandPopup['accent']>, string> = {
  warm: 'bg-[#F8CE6B]/20 text-[#FCD97D] border-[#F8CE6B]/35',
  emerald: 'bg-[#8BD162]/20 text-[#B8F296] border-[#8BD162]/40',
  rose: 'bg-[#F27D85]/22 text-[#FFB8BD] border-[#F27D85]/40',
  amber: 'bg-[#F5BA51]/22 text-[#FFE099] border-[#F5BA51]/40',
};

/**
 * In-app Dynamic Island Cat Pop-out!
 * Anchored right under the iPhone Dynamic Island / top safe-area notch.
 * Normally hidden (0 clutter), springs open with the learner's customized meme cat
 * to roast/cheer on quiz errors, combos, flashcards, pronunciation, speaking & writing.
 */
export const CatIslandToast: React.FC<CatIslandToastProps> = ({
  popup,
  catName,
  breed,
  hat,
  onDismiss,
}) => {
  if (!popup) return null;

  const accent = popup.accent ?? 'warm';
  const displayName = catName?.trim() || DEFAULT_CAT_NAME;

  return (
    <div
      key={popup.id}
      role="status"
      aria-live="polite"
      onClick={onDismiss}
      style={{ top: 'max(env(safe-area-inset-top, 0px), 8px)' }}
      className={`fixed left-1/2 z-[60] w-[min(93vw,392px)] cursor-pointer select-none animate-cat-island-pop rounded-[28px] bg-[#241811]/95 backdrop-blur-md text-[#FFF8EA] border-2 px-3 py-2 ${ACCENT_RING[accent]}`}
    >
      {/* Subtle Dynamic Island top camera notch indicator */}
      <div className="mx-auto mb-1 w-10 h-1 rounded-full bg-white/15" />

      <div className="flex items-center gap-2.5">
        {/* Live Customized Meme Cat Popping Out */}
        <div className="w-12 h-12 rounded-2xl bg-[#FFF6E5] border-2 border-[#E2C28F] flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
          <CatSprite
            breed={breed}
            hat={hat}
            mood={popup.mood}
            boinging
            showShadow={false}
            showMoodBadge={false}
            className="w-12 h-12 -mt-0.5"
          />
        </div>

        {/* Roast Bubble Text */}
        <div className="flex-1 min-w-0 pr-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#E8C88C]">
              🐾 {displayName}
            </span>
            {popup.badge && (
              <span
                className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full border leading-none ${BADGE_STYLE[accent]}`}
              >
                {popup.badge}
              </span>
            )}
          </div>
          <p className="text-[12.5px] font-bold text-[#FFFDF7] leading-snug mt-0.5 line-clamp-3">
            {popup.text}
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDismiss();
          }}
          aria-label="Đóng thông báo mèo"
          className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-[#EBD6B7] flex items-center justify-center shrink-0 cursor-pointer self-start mt-0.5"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
