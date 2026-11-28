import React from 'react';
import { Zap } from 'lucide-react';
import type { CelebrationToast } from '../../types';

interface ConfettiCelebrationProps {
  toast: CelebrationToast | null;
}

export const ConfettiCelebration: React.FC<ConfettiCelebrationProps> = ({ toast }) => {
  if (!toast) return null;

  return (
    <div
      key={toast.id}
      className="fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none animate-float-up"
    >
      <div className="flex items-center gap-2 bg-amber-400 text-amber-950 font-extrabold text-sm px-4 py-2 rounded-full shadow-lg border-2 border-amber-500 whitespace-nowrap">
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white text-amber-500">
          <Zap className="w-4 h-4 fill-amber-400" />
        </span>
        <span>+{toast.xp} XP</span>
        <span className="text-amber-900/80 font-bold">· {toast.message}</span>
      </div>
    </div>
  );
};
