import React, { useCallback, useState } from 'react';
import { ChevronLeft, Search } from 'lucide-react';
import { CatIslandToast } from './components/cat/CatIslandToast';
import { CatWardrobeModal } from './components/cat/CatWardrobeModal';
import { ConfettiCelebration } from './components/common/ConfettiCelebration';
import {
  QuickLookupModal,
  type QuickLookupRequest,
} from './components/common/QuickLookupModal';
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
    catIsland,
    dismissCatIsland,
    showCatIslandMessage,
    triggerCatActivity,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  // Keep visited tabs mounted (hidden via CSS) so switching tabs never loses an active quiz or chat!
  const [visitedTabs, setVisitedTabs] = useState<ActiveTab[]>(['home']);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [levelPickerOpen, setLevelPickerOpen] = useState(false);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [onboardingDismissed, setOnboardingDismissed] = useState(false);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupRequest, setLookupRequest] = useState<QuickLookupRequest | null>(null);

  // Quick-action routing hints from Dashboard -> sub-tabs / scenarios
  const [speakingScenarioIntent, setSpeakingScenarioIntent] = useState<string | null>(null);
  const [vocabSubTabIntent, setVocabSubTabIntent] = useState<'deck' | 'flashcards' | 'quiz' | null>(
    null,
  );

  const showOnboarding = !settings.apiKey.trim() && !settings.onboardingDone && !onboardingDismissed;

  // Suggest level adjustment organically from latest graded writing (0 extra tokens)
  const suggestedLevel = writingHistory[0]?.cefrEstimate ?? null;

  const switchTab = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    setVisitedTabs((prev) => (prev.includes(tab) ? prev : [...prev, tab]));
  }, []);

  const handleNavigate = (tab: ActiveTab, subAction?: string) => {
    switchTab(tab);
    if (tab === 'speaking' && subAction) {
      setSpeakingScenarioIntent(subAction);
    } else if (
      tab === 'vocab' &&
      (subAction === 'flashcards' || subAction === 'quiz' || subAction === 'deck')
    ) {
      setVocabSubTabIntent(subAction);
    }
  };

  const handleOpenQuickLookup = useCallback((req?: QuickLookupRequest) => {
    let selectedWord = req?.word?.trim() ?? '';
    if (!selectedWord && typeof window !== 'undefined') {
      const sel = window.getSelection()?.toString().trim() ?? '';
      if (sel && sel.length <= 50 && !sel.includes('\n')) {
        selectedWord = sel;
      }
    }
    setLookupRequest({
      word: selectedWord || undefined,
      contextSentence: req?.contextSentence,
      source: req?.source ?? 'manual',
    });
    setLookupOpen(true);
  }, []);

  return (
    <div className="min-h-dvh flex flex-col text-[#4A3425]">
      <TopBar
        settings={settings}
        stats={stats}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenLevelTest={() => setLevelPickerOpen(true)}
      />

      <CatIslandToast
        popup={catIsland}
        catName={settings.catName}
        breed={camp.equippedBreed}
        hat={camp.equippedHat}
        onDismiss={dismissCatIsland}
      />

      <ConfettiCelebration toast={toast} offsetForIsland={Boolean(catIsland)} />

      {/* Floating Right-Edge Quick Dictionary Tab (available on all study tabs without leaving exercises) */}
      {activeTab !== 'home' && !lookupOpen && (
        <button
          type="button"
          onClick={() =>
            handleOpenQuickLookup({
              source:
                activeTab === 'speaking'
                  ? 'speaking'
                  : activeTab === 'writing'
                    ? 'writing'
                    : 'manual',
            })
          }
          aria-label="Mở Tra từ nhanh"
          title="Tra từ nhanh không bị thoát bài đang làm"
          className="fixed right-0 top-[44%] -translate-y-1/2 z-40 flex items-center gap-1 pl-2 pr-1.5 py-2.5 rounded-l-2xl bg-[#FFFBF0]/95 hover:bg-[#F5E7CA] border-2 border-r-0 border-[#C8AE84] shadow-md text-[#5C4033] transition-all active:translate-x-0.5 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5 text-[#739E53] -mr-0.5" />
          <div className="flex flex-col items-center leading-none gap-0.5">
            <Search className="w-3.5 h-3.5 text-[#568139]" />
            <span className="text-[10px] font-black tracking-tight">Tra từ</span>
          </div>
        </button>
      )}

      <main className="flex-1 w-full max-w-lg mx-auto px-4 pt-4 pb-24">
        {visitedTabs.includes('home') && (
          <div className={activeTab === 'home' ? '' : 'hidden'}>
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
          </div>
        )}

        {visitedTabs.includes('grammar') && (
          <div className={activeTab === 'grammar' ? '' : 'hidden'}>
            <GrammarTab
              settings={settings}
              completedIds={completedGrammarIds}
              onMarkCompleted={markGrammarCompleted}
              onAwardXP={(xp, msg, celebrate) =>
                awardXP(xp, msg, { celebrate, activity: 'lesson' })
              }
              onCatActivity={triggerCatActivity}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          </div>
        )}

        {visitedTabs.includes('speaking') && (
          <div className={activeTab === 'speaking' ? '' : 'hidden'}>
            <SpeakingTab
              settings={settings}
              catBreed={camp.equippedBreed}
              catHat={camp.equippedHat}
              initialScenarioId={speakingScenarioIntent}
              onClearInitialScenario={() => setSpeakingScenarioIntent(null)}
              hasWord={hasWord}
              onSaveWord={saveWordWithAI}
              onQuickLookup={(word, contextSentence) =>
                handleOpenQuickLookup({ word, contextSentence, source: 'speaking' })
              }
              onCatRoast={showCatIslandMessage}
              onAwardXP={(xp, msg, celebrate) =>
                awardXP(xp, msg, { celebrate, activity: 'speaking' })
              }
              onOpenSettings={() => setSettingsOpen(true)}
            />
          </div>
        )}

        {visitedTabs.includes('writing') && (
          <div className={activeTab === 'writing' ? '' : 'hidden'}>
            <WritingTab
              settings={settings}
              catBreed={camp.equippedBreed}
              catHat={camp.equippedHat}
              history={writingHistory}
              onSaveEvaluation={addWritingEvaluation}
              onClearHistory={clearWritingHistory}
              hasWord={hasWord}
              onSaveWord={saveWordWithAI}
              onCatRoast={showCatIslandMessage}
              onAwardXP={(xp, msg, celebrate) =>
                awardXP(xp, msg, { celebrate, activity: 'writing' })
              }
              onOpenSettings={() => setSettingsOpen(true)}
            />
          </div>
        )}

        {visitedTabs.includes('vocab') && (
          <div className={activeTab === 'vocab' ? '' : 'hidden'}>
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
              onCatActivity={triggerCatActivity}
              onAwardQuizXP={(xp, msg) =>
                awardXP(xp, msg, { celebrate: true, activity: 'quiz' })
              }
              onOpenSettings={() => setSettingsOpen(true)}
            />
          </div>
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        dueVocabCount={dueVocabCount}
        onChangeTab={switchTab}
      />

      {/* Quick Lookup Drawer Overlay */}
      <QuickLookupModal
        isOpen={lookupOpen}
        initialRequest={lookupRequest}
        settings={settings}
        vocab={vocab}
        hasWord={hasWord}
        onAddBulkWords={addBulkVocabCards}
        onClose={() => setLookupOpen(false)}
        onOpenSettings={() => setSettingsOpen(true)}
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
