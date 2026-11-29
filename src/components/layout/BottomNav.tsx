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
    label: 'Trang chủ',
    icon: Home,
    activeColor: 'text-emerald-600',
    activeBg: 'bg-emerald-50 border-emerald-200',
  },
  {
    id: 'grammar',
    label: 'Ngữ pháp',
    icon: GraduationCap,
    activeColor: 'text-teal-600',
    activeBg: 'bg-teal-50 border-teal-200',
  },
  {
    id: 'speaking',
    label: 'Nói',
    icon: Mic,
    activeColor: 'text-sky-600',
    activeBg: 'bg-sky-50 border-sky-200',
  },
  {
    id: 'writing',
    label: 'Viết',
    icon: PenLine,
    activeColor: 'text-violet-600',
    activeBg: 'bg-violet-50 border-violet-200',
  },
  {
    id: 'vocab',
    label: 'Từ vựng',
    icon: BookOpen,
    activeColor: 'text-amber-600',
    activeBg: 'bg-amber-50 border-amber-200',
  },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  dueVocabCount,
  onChangeTab,
}) => {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t-2 border-slate-200 pb-safe">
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
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
                {tab.id === 'vocab' && dueVocabCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center border-2 border-white">
                    {dueVocabCount > 9 ? '9+' : dueVocabCount}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] mt-0.5 leading-tight whitespace-nowrap ${
                  isActive ? 'font-extrabold' : 'font-semibold'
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
