import React, { useState } from 'react';
import { ConfettiCelebration } from './components/common/ConfettiCelebration';
import { DashboardTab } from './components/dashboard/DashboardTab';
import { BottomNav } from './components/layout/BottomNav';
import { TopBar } from './components/layout/TopBar';
import { OnboardingModal } from './components/onboarding/OnboardingModal';
import { PlacementTestModal } from './components/onboarding/PlacementTestModal';
import { SettingsModal } from './components/settings/SettingsModal';
import { SpeakingTab } from './components/speaking/SpeakingTab';
import { VocabTab } from './components/vocab/VocabTab';
import { WritingTab } from './components/writing/WritingTab';
import { useAppState } from './hooks/useAppState';
import type { ActiveTab } from './types';

export const App: React.FC = () => {
  const {
    settings,
    updateSettings,
    stats,
    awardXP,
    vocab,
    dueVocabCount,
    hasWord,
    saveWordWithAI,
    deleteVocabCard,
    reviewVocabCard,
    writingHistory,
    addWritingEvaluation,
    clearWritingHistory,
    resetProgress,
    toast,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [placementTestOpen, setPlacementTestOpen] = useState(false);
  const [onboardingDismissed, setOnboardingDismissed] = useState(false);

  // Quick-action routing hints from Dashboard -> sub-tabs / scenarios
  const [speakingScenarioIntent, setSpeakingScenarioIntent] = useState<string | null>(null);
  const [vocabSubTabIntent, setVocabSubTabIntent] = useState<'deck' | 'flashcards' | 'quiz' | null>(
    null,
  );

  const showOnboarding = !settings.apiKey.trim() && !settings.onboardingDone && !onboardingDismissed;

  const handleNavigate = (tab: ActiveTab, subAction?: string) => {
    setActiveTab(tab);
    if (tab === 'speaking' && subAction) {
      setSpeakingScenarioIntent(subAction);
    } else if (tab === 'vocab' && (subAction === 'flashcards' || subAction === 'quiz' || subAction === 'deck')) {
      setVocabSubTabIntent(subAction);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50 text-slate-800">
      <TopBar
        settings={settings}
        stats={stats}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenLevelTest={() => {
          if (!settings.apiKey.trim()) {
            setSettingsOpen(true);
          } else {
            setPlacementTestOpen(true);
          }
        }}
      />

      <ConfettiCelebration toast={toast} />

      <main className="flex-1 w-full max-w-lg mx-auto px-4 pt-4 pb-24">
        {activeTab === 'home' && (
          <DashboardTab
            settings={settings}
            stats={stats}
            vocabCount={vocab.length}
            dueVocabCount={dueVocabCount}
            onNavigate={handleNavigate}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenLevelTest={() => {
              if (!settings.apiKey.trim()) {
                setSettingsOpen(true);
              } else {
                setPlacementTestOpen(true);
              }
            }}
          />
        )}

        {activeTab === 'speaking' && (
          <SpeakingTab
            settings={settings}
            initialScenarioId={speakingScenarioIntent}
            onClearInitialScenario={() => setSpeakingScenarioIntent(null)}
            hasWord={hasWord}
            onSaveWord={saveWordWithAI}
            onAwardXP={(xp, msg, celebrate) =>
              awardXP(xp, msg, { celebrate, activity: 'speaking' })
            }
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}

        {activeTab === 'writing' && (
          <WritingTab
            settings={settings}
            history={writingHistory}
            onSaveEvaluation={addWritingEvaluation}
            onClearHistory={clearWritingHistory}
            hasWord={hasWord}
            onSaveWord={saveWordWithAI}
            onAwardXP={(xp, msg, celebrate) =>
              awardXP(xp, msg, { celebrate, activity: 'writing' })
            }
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}

        {activeTab === 'vocab' && (
          <VocabTab
            settings={settings}
            vocab={vocab}
            initialSubTab={vocabSubTabIntent}
            onClearInitialSubTab={() => setVocabSubTabIntent(null)}
            onSaveWordWithAI={saveWordWithAI}
            onDeleteWord={deleteVocabCard}
            onReviewCard={reviewVocabCard}
            onAwardQuizXP={(xp, msg) =>
              awardXP(xp, msg, { celebrate: true, activity: 'quiz' })
            }
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        dueVocabCount={dueVocabCount}
        onChangeTab={setActiveTab}
      />

      {/* First-time BYOK Onboarding Modal */}
      <OnboardingModal
        isOpen={showOnboarding}
        settings={settings}
        onComplete={(patch) => updateSettings(patch)}
        onStartPlacementTest={(apiKey, model) => {
          updateSettings({ apiKey, model, onboardingDone: true });
          setPlacementTestOpen(true);
        }}
        onSkipPreview={() => setOnboardingDismissed(true)}
      />

      {/* 5-Question AI Placement Test Modal */}
      <PlacementTestModal
        isOpen={placementTestOpen}
        apiKey={settings.apiKey}
        model={settings.model}
        currentLevel={settings.level}
        onClose={() => setPlacementTestOpen(false)}
        onApplyLevel={(level) => updateSettings({ level })}
        onCompleteXP={() =>
          awardXP(20, 'Hoàn thành test trình độ AI!', { celebrate: true, activity: 'lesson' })
        }
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={updateSettings}
        onOpenPlacementTest={() => {
          if (settings.apiKey.trim()) {
            setPlacementTestOpen(true);
          }
        }}
        onResetProgress={resetProgress}
      />
    </div>
  );
};

export default App;
