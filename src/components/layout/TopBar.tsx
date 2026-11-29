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
    <header className="sticky top-0 z-30 bg-[#FFFBF0]/95 backdrop-blur-md border-b-2 border-[#E3CEAA] pt-safe">
      <div className="max-w-lg mx-auto px-3 h-14 flex items-center justify-between gap-1.5">
        {/* Left: Goofy Soup Cat Mascot + Brand & Credit */}
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#9DC183] border-2 border-[#759B59] shadow-xs shrink-0 flex items-center justify-center overflow-hidden">
            <img
              src="/art/app-icon-v3.webp"
              alt="Stupid English Cat Mascot"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-col min-w-0">
            <span className="font-black text-[13px] text-[#4A3425] tracking-tight leading-none whitespace-nowrap">
              Stupid English
            </span>
            <span className="text-[9.5px] text-[#668E48] font-extrabold leading-tight mt-0.5 whitespace-nowrap">
              by vucongngocthai
            </span>
          </div>
        </div>

        {/* Right: Streak + XP + CEFR Level Pill + Settings */}
        <div className="flex items-center gap-1 shrink-0">
          <div
            className={`inline-flex items-center gap-0.5 px-1.5 py-1 rounded-xl border-2 text-[11px] font-black ${
              stats.streak > 0
                ? 'bg-[#FDF0DE] border-[#EAC396] text-[#B8591E]'
                : 'bg-[#F5ECD9] border-[#E0CEAF] text-[#9A8168]'
            }`}
            title="Chuỗi ngày học liên tiếp (Streak)"
          >
            <Flame
              className={`w-3 h-3 ${
                stats.streak > 0 ? 'text-[#E07634] fill-[#F5A74B]' : 'text-[#C2AE93]'
              }`}
            />
            <span>{stats.streak}</span>
          </div>

          <div
            className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded-xl bg-[#FDF2D2] border-2 border-[#E7C67E] text-[#8A5416] text-[11px] font-black"
            title="Tổng điểm thưởng XP"
          >
            <Zap className="w-3 h-3 text-[#D98829] fill-[#F5C451]" />
            <span>{stats.totalXP}</span>
          </div>

          <button
            type="button"
            onClick={onOpenLevelTest}
            className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-xl border-2 text-[11px] font-black transition-transform active:scale-95 cursor-pointer ${levelMeta.badgeBg}`}
            title="Trình độ hiện tại — Bấm để đổi trình độ"
          >
            <span>{settings.level}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="relative w-8 h-8 rounded-xl bg-[#F4E7CE] hover:bg-[#EAD8B6] border border-[#DFC7A0] text-[#5C4033] flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
            aria-label="Cài đặt"
            title="Cài đặt API Key, Mèo & Tác giả"
          >
            <Settings className="w-4 h-4" />
            {!hasKey && (
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#DF6974] border-2 border-[#FFFBF0] animate-pulse" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
