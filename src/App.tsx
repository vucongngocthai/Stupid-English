import React, { useState } from 'react';
import { ConfettiCelebration } from './components/common/ConfettiCelebration';
import { CatWardrobeModal } from './components/cat/CatWardrobeModal';
import { DashboardTab } from './components/dashboard/DashboardTab';
import { GrammarTab } from './components/grammar/GrammarTab';
import { BottomNav } from './components/layout/BottomNav';
import { TopBar } from './components/layout/TopBar';
import { LevelPickerModal } from './components/onboarding/LevelPickerModal';
import { OnboardingModal } from './components/onboarding/OnboardingModal';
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
    camp,
    awardXP,
    pokeCat,
    claimDailyQuest,
    selectOrBuyHat,
    selectOrBuyBreed,
    vocab,
    dueVocabCount,
    hasWord,
    addBulkVocabCards,
    saveWordWithAI,
    deleteVocabCard,
    reviewVocabCard,
    writingHistory,
    addWritingEvaluation,
    clearWritingHistory,
    completedGrammarIds,
    markGrammarCompleted,
    resetProgress,
    toast,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [levelPickerOpen, setLevelPickerOpen] = useState(false);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [onboardingDismissed, setOnboardingDismissed] = useState(false);

  // Quick-action routing hints from Dashboard -> sub-tabs / scenarios
  const [speakingScenarioIntent, setSpeakingScenarioIntent] = useState<string | null>(null);
  const [vocabSubTabIntent, setVocabSubTabIntent] = useState<'deck' | 'flashcards' | 'quiz' | null>(
    null,
  );

  const showOnboarding = !settings.apiKey.trim() && !settings.onboardingDone && !onboardingDismissed;

  // Suggest level adjustment organically from latest graded writing (0 extra tokens)
  const suggestedLevel = writingHistory[0]?.cefrEstimate ?? null;

  const handleNavigate = (tab: ActiveTab, subAction?: string) => {
    setActiveTab(tab);
    if (tab === 'speaking' && subAction) {
      setSpeakingScenarioIntent(subAction);
    } else if (
      tab === 'vocab' &&
      (subAction === 'flashcards' || subAction === 'quiz' || subAction === 'deck')
    ) {
      setVocabSubTabIntent(subAction);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col text-[#4A3425]">
      <TopBar
        settings={settings}
        stats={stats}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenLevelTest={() => setLevelPickerOpen(true)}
      />

      <ConfettiCelebration toast={toast} />

      <main className="flex-1 w-full max-w-lg mx-auto px-4 pt-4 pb-24">
        {activeTab === 'home' && (
          <DashboardTab
            settings={settings}
            stats={stats}
            camp={camp}
            vocabCount={vocab.length}
            dueVocabCount={dueVocabCount}
            completedGrammarCount={completedGrammarIds.length}
            suggestedLevel={suggestedLevel}
            onApplySuggestedLevel={(lvl) => updateSettings({ level: lvl })}
            onPokeCat={pokeCat}
            onClaimQuest={claimDailyQuest}
            onOpenWardrobe={() => setWardrobeOpen(true)}
            onNavigate={handleNavigate}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenLevelPicker={() => setLevelPickerOpen(true)}
          />
        )}

        {activeTab === 'grammar' && (
          <GrammarTab
            settings={settings}
            completedIds={completedGrammarIds}
            onMarkCompleted={markGrammarCompleted}
            onAwardXP={(xp, msg, celebrate) =>
              awardXP(xp, msg, { celebrate, activity: 'lesson' })
            }
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}

        {activeTab === 'speaking' && (
          <SpeakingTab
            settings={settings}
            catBreed={camp.equippedBreed}
            catHat={camp.equippedHat}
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
            catBreed={camp.equippedBreed}
            catHat={camp.equippedHat}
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
            hasWord={hasWord}
            onSaveWordWithAI={saveWordWithAI}
            onAddBulkWords={addBulkVocabCards}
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
        onSkipPreview={() => setOnboardingDismissed(true)}
      />

      {/* Can-Do Self-Assessment Level Picker Modal (0 tokens) */}
      <LevelPickerModal
        isOpen={levelPickerOpen}
        currentLevel={settings.level}
        ttsRate={settings.ttsRate}
        onClose={() => setLevelPickerOpen(false)}
        onSelectLevel={(level) => updateSettings({ level })}
      />

      {/* Cat Wardrobe, Breeds & Sass Personality Modal */}
      <CatWardrobeModal
        isOpen={wardrobeOpen}
        settings={settings}
        camp={camp}
        onClose={() => setWardrobeOpen(false)}
        onUpdateSettings={updateSettings}
        onSelectOrBuyHat={selectOrBuyHat}
        onSelectOrBuyBreed={selectOrBuyBreed}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={updateSettings}
        onOpenLevelPicker={() => setLevelPickerOpen(true)}
        onOpenWardrobe={() => setWardrobeOpen(true)}
        onResetProgress={resetProgress}
      />
    </div>
  );
};

export default App;
