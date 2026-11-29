import React from 'react';
import { BookOpen, GraduationCap, Home, Mic, PenLine } from 'lucide-react';
import type { ActiveTab } from '../../types';

interface BottomNavProps {
  activeTab: ActiveTab;
  dueVocabCount: number;
  onChangeTab: (tab: ActiveTab) => void;
}

const TABS: {
  id: ActiveTab;
  label: string;
  icon: React.FC<{ className?: string }>;
  activeColor: string;
  activeBg: string;
}[] = [
  {
    id: 'home',
    label: 'Bếp Súp',
    icon: Home,
    activeColor: 'text-[#4F7A33]',
    activeBg: 'bg-[#E9F3DD] border-[#B9D59C]',
  },
  {
    id: 'grammar',
    label: 'Ngữ pháp',
    icon: GraduationCap,
    activeColor: 'text-[#3F7A5E]',
    activeBg: 'bg-[#E4F3EC] border-[#A8D4BE]',
  },
  {
    id: 'speaking',
    label: 'Nói',
    icon: Mic,
    activeColor: 'text-[#3B7C9C]',
    activeBg: 'bg-[#E5F2F7] border-[#B0D4E3]',
  },
  {
    id: 'writing',
    label: 'Viết',
    icon: PenLine,
    activeColor: 'text-[#755391]',
    activeBg: 'bg-[#F2EBF8] border-[#D3BEE6]',
  },
  {
    id: 'vocab',
    label: 'Từ vựng',
    icon: BookOpen,
    activeColor: 'text-[#B46B1C]',
    activeBg: 'bg-[#FDF1D6] border-[#E7C684]',
  },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  dueVocabCount,
  onChangeTab,
}) => {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-[#FFFBF0]/95 backdrop-blur-md border-t-2 border-[#E3CEAA] pb-safe">
      <div className="max-w-lg mx-auto px-1.5 py-1.5 grid grid-cols-5 gap-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-0.5 rounded-2xl border-2 transition-all cursor-pointer active:scale-95 ${
                isActive
                  ? `${tab.activeBg} ${tab.activeColor}`
                  : 'border-transparent text-[#9B816A] hover:text-[#5C4033]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
                {tab.id === 'vocab' && dueVocabCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#DF6974] text-white text-[9px] font-extrabold flex items-center justify-center border-2 border-[#FFFBF0]">
                    {dueVocabCount > 9 ? '9+' : dueVocabCount}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] mt-0.5 leading-tight whitespace-nowrap ${
                  isActive ? 'font-black' : 'font-bold'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
