export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type ActiveTab = 'home' | 'grammar' | 'speaking' | 'writing' | 'vocab';

export type WritingMode = 'casual' | 'ielts' | 'academic';

export type SRSRating = 'hard' | 'good' | 'easy';

export interface UserSettings {
  apiKey: string;
  model: string;
  level: CEFRLevel;
  dailyGoalXP: number;
  ttsRate: number;
  autoPlayTTS: boolean;
  onboardingDone: boolean;
}

export interface UserStats {
  totalXP: number;
  todayXP: number;
  streak: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  weeklyXP: Record<string, number>; // YYYY-MM-DD -> XP earned
  lessonsCompleted: number;
  speakingTurns: number;
  essaysReviewed: number;
  quizzesCompleted: number;
}

export interface GrammarExample {
  en: string;
  vi: string;
}

export interface GrammarTopic {
  id: string;
  level: CEFRLevel;
  titleVi: string;
  titleEn: string;
  emoji: string;
  summaryVi: string;
  formula: {
    positive: string;
    negative: string;
    question: string;
  };
  whenToUseVi: string[];
  memoryTipVi: string;
  commonMistake: {
    wrong: string;
    right: string;
    whyVi: string;
  };
  examples: GrammarExample[];
}

export interface GrammarQuestion {
  id: number;
  type: 'multiple-choice' | 'find-error';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
}

export interface SpeakingScenario {
  id: string;
  titleVi: string;
  subtitleVi: string;
  emoji: string;
  roleAi: string;
  contextEn: string;
  color: 'emerald' | 'sky' | 'amber' | 'violet' | 'rose';
}

export interface MispronouncedWord {
  word: string;
  ipa: string;
  tipVi: string;
}

export interface PronunciationFeedback {
  score: number; // 0-100
  intonationRating: string;
  fluencyRating: string;
  commentVi: string;
  mispronouncedWords: MispronouncedWord[];
}

export interface SpeakingMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  translationVi?: string;
  createdAt: number;
  // Attached to AI turn responding to user's previous input
  naturalRewrite?: string;
  isAlreadyNatural?: boolean;
  explanationVi?: string;
  suggestedWords?: string[];
  replyHints?: string[];
  // Attached to user multimodal voice turn
  pronunciation?: PronunciationFeedback;
  isAudioTurn?: boolean;
}

export interface WritingErrorItem {
  original: string;
  correction: string;
  type: string;
  explanationVi: string;
}

export interface UpgradedSegment {
  text: string;
  improved: boolean;
  noteVi?: string;
}

export interface WritingEvaluation {
  id: string;
  createdAt: number;
  mode: WritingMode;
  level: CEFRLevel;
  originalText: string;
  estimatedScore: string;
  numericScore: number; // 0-100
  cefrEstimate: CEFRLevel;
  summaryVi: string;
  strengthsVi: string[];
  errors: WritingErrorItem[];
  upgradedSegments: UpgradedSegment[];
  upgradedFullText: string;
  suggestedWords: string[];
}

export interface VocabCard {
  id: string;
  word: string;
  partOfSpeech: string;
  ipa: string;
  meaningVi: string;
  exampleEn: string;
  exampleVi: string;
  level: CEFRLevel;
  source: 'manual' | 'speaking' | 'writing' | 'image' | 'starter';
  createdAt: number;
  // Simple Spaced Repetition fields
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: number; // timestamp ms
  lastRating?: SRSRating;
}

export interface ExtractedVocabItem {
  word: string;
  partOfSpeech: string;
  ipa: string;
  meaningVi: string;
  exampleEn: string;
  exampleVi: string;
}

export interface ImageVocabResult {
  sceneSummaryEn: string;
  sceneSummaryVi: string;
  items: ExtractedVocabItem[];
}

export interface QuizQuestion {
  id: number;
  type: 'multiple-choice' | 'fill-blank';
  prompt: string;
  contextVi?: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
  targetWord: string;
}

export interface CelebrationToast {
  id: number;
  xp: number;
  message: string;
}
