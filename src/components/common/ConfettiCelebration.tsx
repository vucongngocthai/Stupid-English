import React from 'react';
import { Zap } from 'lucide-react';
import type { CelebrationToast } from '../../types';

interface ConfettiCelebrationProps {
  toast: CelebrationToast | null;
  offsetForIsland?: boolean;
}

export const ConfettiCelebration: React.FC<ConfettiCelebrationProps> = ({
  toast,
  offsetForIsland = false,
}) => {
  if (!toast) return null;

  return (
    <div
      key={toast.id}
      style={
        offsetForIsland
          ? { top: 'calc(max(env(safe-area-inset-top, 0px), 8px) + 108px)' }
          : undefined
      }
      className={`fixed left-1/2 -translate-x-1/2 z-50 pointer-events-none animate-float-up w-max max-w-[calc(100vw-2rem)] transition-all ${
        offsetForIsland ? '' : 'top-20'
      }`}
    >
      <div className="flex items-center gap-1.5 bg-[#F8CE6B] text-[#4A3425] font-black text-xs sm:text-sm px-3.5 py-2 rounded-full shadow-lg border-2 border-[#C89336]">
        {toast.xp > 0 && (
          <span className="inline-flex items-center gap-0.5 shrink-0">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#FFFDF7] text-[#D9822B]">
              <Zap className="w-3.5 h-3.5 fill-[#F5C451]" />
            </span>
            <span>+{toast.xp} XP</span>
          </span>
        )}
        {toast.fish && toast.fish > 0 && (
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#FFFDF7]/85 text-[#5C4033] text-[11px] shrink-0">
            +{toast.fish} 🐟
          </span>
        )}
        <span className="text-[#5C4033] font-bold truncate">· {toast.message}</span>
      </div>
    </div>
  );
};
