import React from 'react';
import { Flame, Settings, Zap } from 'lucide-react';
import { getLevelMeta } from '../../constants/learning';
import type { UserSettings, UserStats } from '../../types';

interface TopBarProps {
  settings: UserSettings;
  stats: UserStats;
  onOpenSettings: () => void;
  onOpenLevelTest: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  settings,
  stats,
  onOpenSettings,
  onOpenLevelTest,
}) => {
  const levelMeta = getLevelMeta(settings.level);
  const hasKey = Boolean(settings.apiKey.trim());

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-2 border-slate-100 pt-safe">
      <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between gap-2">
        {/* Left: Goofy Mascot + App Brand & Credit */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-green-400 to-emerald-600 p-0.5 shadow-sm shrink-0 flex items-center justify-center">
            <img
              src="/favicon.svg"
              alt="Stupid English Mascot"
              className="w-full h-full rounded-[10px] object-cover"
            />
          </div>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-black text-sm text-slate-900 tracking-tight truncate">
                Stupid English
              </span>
              <span className="text-xs">🤪</span>
            </div>
            <span className="text-[10px] text-emerald-600 font-extrabold truncate">
              by vucongngocthai
            </span>
          </div>

          <div
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl border-2 text-xs font-extrabold ${
              stats.streak > 0
                ? 'bg-orange-50 border-orange-200 text-orange-600'
                : 'bg-slate-50 border-slate-200 text-slate-400'
            }`}
            title="Chuỗi ngày học liên tiếp (Streak)"
          >
            <Flame
              className={`w-3.5 h-3.5 ${
                stats.streak > 0 ? 'text-orange-500 fill-orange-400' : 'text-slate-300'
              }`}
            />
            <span>{stats.streak}</span>
          </div>

          <div
            className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-amber-50 border-2 border-amber-200 text-amber-700 text-xs font-extrabold"
            title="Tổng điểm thưởng XP"
          >
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
            <span>{stats.totalXP}</span>
          </div>
        </div>

        {/* Right: CEFR Level Pill + Settings */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenLevelTest}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border-2 text-xs font-extrabold transition-transform active:scale-95 cursor-pointer ${levelMeta.badgeBg}`}
            title="Trình độ hiện tại — Bấm để kiểm tra hoặc đổi trình độ"
          >
            <span>{settings.level}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="relative w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
            aria-label="Cài đặt"
            title="Cài đặt API Key & Tác giả"
          >
            <Settings className="w-5 h-5" />
            {!hasKey && (
              <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-rose-500 border-2 border-white animate-pulse" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
