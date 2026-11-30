import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  AudioLines,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  Loader2,
  Mic,
  Plus,
  RotateCw,
  Search,
  Sparkles,
  Square,
  Trash2,
  Trophy,
  Volume2,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import {
  evaluateWordPronunciation,
  extractVocabFromImage,
  generateVocabQuiz,
} from '../../services/gemini';
import type {
  CatActivityEvent,
  CatIslandPopup,
  ExtractedVocabItem,
  ImageVocabResult,
  QuizQuestion,
  SRSRating,
  UserSettings,
  VocabCard,
} from '../../types';
import { compressImageToBase64 } from '../../utils/imageUtils';
import { Button3D } from '../common/Button3D';

type VocabSubTab = 'deck' | 'flashcards' | 'quiz';

interface FlashcardPronResult {
  mode: 'stt' | 'ai';
  score: number;
  passed: boolean;
  heard: string;
  tipVi: string;
}

function normalizeWord(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function scoreQuickSpeech(spokenRaw: string, targetRaw: string): FlashcardPronResult {
  const spoken = normalizeWord(spokenRaw);
  const target = normalizeWord(targetRaw);
  if (!spoken) {
    return {
      mode: 'stt',
      score: 0,
      passed: false,
      heard: '(Chưa nghe rõ)',
      tipVi: 'Hãy bấm lại và đọc to, rõ gần micro hơn nhé!',
    };
  }
  if (spoken === target || spoken.split(' ').includes(target)) {
    return {
      mode: 'stt',
      score: 96,
      passed: true,
      heard: spokenRaw.trim(),
      tipVi: 'Nhận diện chuẩn xác! Phát âm rất rõ ràng.',
    };
  }
  const dist = levenshtein(spoken, target);
  const maxLen = Math.max(spoken.length, target.length, 1);
  const ratio = Math.max(0, 1 - dist / maxLen);
  const score = Math.round(ratio * 100);
  const passed = score >= 82;
  return {
    mode: 'stt',
    score,
    passed,
    heard: spokenRaw.trim(),
    tipVi: passed
      ? 'Đọc khá chuẩn! Chú ý giữ rõ trọng âm và âm cuối nhé.'
      : `Máy nghe thành "${spokenRaw.trim()}" thay vì "${targetRaw}". Nghe lại loa mẫu rồi thử đọc chậm rõ từng âm nhé!`,
  };
}

interface VocabTabProps {
  settings: UserSettings;
  vocab: VocabCard[];
  initialSubTab?: VocabSubTab | null;
  onClearInitialSubTab: () => void;
  hasWord: (word: string) => boolean;
  onSaveWordWithAI: (
    word: string,
    source: VocabCard['source'],
    context?: string,
  ) => Promise<{ ok: boolean; alreadyExists?: boolean; error?: string }>;
  onAddBulkWords: (
    items: ExtractedVocabItem[],
    source: VocabCard['source'],
  ) => { addedCount: number; skippedCount: number };
  onDeleteWord: (id: string) => void;
  onReviewCard: (id: string, rating: SRSRating) => void;
  onCatActivity?: (
    event: CatActivityEvent,
    options?: { extra?: string; badge?: string; accent?: CatIslandPopup['accent'] },
  ) => void;
  onAwardQuizXP: (xp: number, message: string) => void;
  onOpenSettings: () => void;
}

function formatNextReview(nextReviewAt: number): { label: string; isDue: boolean } {
  const diffMs = nextReviewAt - Date.now();
  if (diffMs <= 0) return { label: 'Đến hạn ôn', isDue: true };
  const diffMins = Math.round(diffMs / 60000);
  if (diffMins < 60) return { label: `Sau ${diffMins} phút`, isDue: false };
  const diffHours = Math.round(diffMs / 3600000);
  if (diffHours < 24) return { label: `Sau ${diffHours} giờ`, isDue: false };
  const diffDays = Math.round(diffMs / 86400000);
  return { label: `Sau ${diffDays} ngày`, isDue: false };
}

export const VocabTab: React.FC<VocabTabProps> = ({
  settings,
  vocab,
  initialSubTab,
  onClearInitialSubTab,
  hasWord,
  onSaveWordWithAI,
  onAddBulkWords,
  onDeleteWord,
  onReviewCard,
  onCatActivity,
  onAwardQuizXP,
  onOpenSettings,
}) => {
  const [subTab, setSubTab] = useState<VocabSubTab>('deck');
  const [newWord, setNewWord] = useState('');
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState('');
  const [onlyDue, setOnlyDue] = useState(false);
  const [hideMeanings, setHideMeanings] = useState(false);
  const [revealedCardIds, setRevealedCardIds] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  // Image Vocab Scanner state
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const [imageScanning, setImageScanning] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageSizeKB, setImageSizeKB] = useState<number | null>(null);
  const [imageScanResult, setImageScanResult] = useState<ImageVocabResult | null>(null);

  // Flashcard 3D state
  const [practiceAllMode, setPracticeAllMode] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionReviewed, setSessionReviewed] = useState(0);

  // Flashcard 3D Pronunciation Practice state (BOTH 0-token STT + AI Audio Check for iOS & Android)
  const stt = useSpeechRecognition();
  const recorder = useAudioRecorder();
  const [pronCheckingAI, setPronCheckingAI] = useState(false);
  const [pronResult, setPronResult] = useState<FlashcardPronResult | null>(null);
  const [pronError, setPronError] = useState<string | null>(null);
  const sttBufferRef = useRef('');
  const wasListeningRef = useRef(false);

  // AI Quiz state
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizStreak, setQuizStreak] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const tts = useTextToSpeech(settings.ttsRate);

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
      onClearInitialSubTab();
    }
  }, [initialSubTab, onClearInitialSubTab]);

  const dueCards = useMemo(() => {
    const now = Date.now();
    return vocab.filter((c) => c.nextReviewAt <= now);
  }, [vocab]);

  const filteredDeck = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vocab.filter((c) => {
      if (onlyDue && c.nextReviewAt > Date.now()) return false;
      if (!q) return true;
      return (
        c.word.toLowerCase().includes(q) ||
        c.meaningVi.toLowerCase().includes(q) ||
        c.partOfSpeech.toLowerCase().includes(q)
      );
    });
  }, [vocab, search, onlyDue]);

  // Active flashcard deck queue
  const flashcardQueue = useMemo(() => {
    if (!practiceAllMode && dueCards.length > 0) return dueCards;
    return practiceAllMode ? vocab : [];
  }, [dueCards, practiceAllMode, vocab]);

  const currentCard = flashcardQueue[cardIndex] ?? null;

  // Reset pronunciation feedback whenever moving to another flashcard
  useEffect(() => {
    setPronResult(null);
    setPronError(null);
    sttBufferRef.current = '';
    if (stt.isListening) stt.stopListening();
    if (recorder.isRecording) recorder.cancelRecording();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentCard?.id, subTab]);

  // Auto-evaluate spoken quick-check when STT stops cleanly (important on mobile Safari/Chrome!)
  useEffect(() => {
    if (wasListeningRef.current && !stt.isListening && currentCard) {
      const spoken = sttBufferRef.current.trim();
      if (spoken) {
        const res = scoreQuickSpeech(spoken, currentCard.word);
        setPronResult(res);
        onCatActivity?.(res.passed ? 'pronunciationPass' : 'pronunciationFail', {
          extra: currentCard.word,
          badge: res.passed ? `Chuẩn ${res.score}%` : `Nghe: "${res.heard}"`,
        });
      }
    }
    wasListeningRef.current = stt.isListening;
  }, [currentCard, onCatActivity, stt.isListening]);

  const handleToggleQuickPron = () => {
    if (!currentCard) return;
    setPronError(null);
    stt.clearError();
    recorder.clearError();
    tts.stop();

    if (recorder.isRecording) {
      recorder.cancelRecording();
    }

    if (stt.isListening) {
      stt.stopListening();
      return;
    }

    if (!stt.isSupported) {
      setPronError(
        'Trình duyệt này chưa bật nhận diện 0-token. Bạn bấm nút "AI nghe kỹ" bên cạnh — hoạt động mượt trên cả iPhone & Android nhé!',
      );
      return;
    }

    setPronResult(null);
    sttBufferRef.current = '';
    stt.startListening((live) => {
      sttBufferRef.current = live;
      // Instant auto-complete when the target word is matched cleanly!
      const normalizedLive = normalizeWord(live);
      const normalizedTarget = normalizeWord(currentCard.word);
      if (
        normalizedLive === normalizedTarget ||
        normalizedLive.split(' ').includes(normalizedTarget)
      ) {
        stt.stopListening();
      }
    }, 'en-US');
  };

  const handleToggleAIPron = async () => {
    if (!currentCard || pronCheckingAI) return;
    setPronError(null);
    stt.clearError();
    recorder.clearError();
    tts.stop();

    if (stt.isListening) {
      stt.stopListening();
    }

    if (!recorder.isRecording) {
      if (!settings.apiKey.trim()) {
        setPronError('Cần nhập Gemini API Key trong Cài đặt để dùng chế độ AI nghe kỹ nhé!');
        return;
      }
      setPronResult(null);
      await recorder.startRecording();
      return;
    }

    const recorded = await recorder.stopRecording();
    if (!recorded) return;

    setPronCheckingAI(true);
    try {
      const res = await evaluateWordPronunciation(
        settings.apiKey,
        settings.model,
        currentCard.word,
        currentCard.ipa,
        recorded.base64,
        recorded.mimeType,
      );
      setPronResult({ mode: 'ai', ...res });
      onCatActivity?.(res.passed ? 'pronunciationPass' : 'pronunciationFail', {
        extra: currentCard.word,
        badge: `AI chấm ${res.score}/100`,
      });
    } catch (err) {
      setPronError(err instanceof Error ? err.message : 'Không thể chấm phát âm lúc này.');
    } finally {
      setPronCheckingAI(false);
    }
  };

  const handleAddWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || adding) return;
    if (!settings.apiKey.trim()) {
      setError('Bạn chưa nhập Gemini API Key để tự động tra IPA & nghĩa. Hãy mở Cài đặt nhé!');
      return;
    }

    setError(null);
    setAdding(true);
    const res = await onSaveWordWithAI(newWord.trim(), 'manual');
    setAdding(false);

    if (res.ok) {
      if (res.alreadyExists) {
        setError(`Từ "${newWord.trim()}" đã có sẵn trong kho từ vựng của bạn rồi!`);
      } else {
        setNewWord('');
      }
    } else if (res.error) {
      setError(res.error);
    }
  };

  const handleImageFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input value so selecting the same image again still triggers onChange
    e.target.value = '';
    if (!file) return;

    if (!settings.apiKey.trim()) {
      setError('Bạn chưa nhập Gemini API Key để quét ảnh lấy từ vựng. Hãy mở Cài đặt nhé!');
      return;
    }

    setError(null);
    setImageScanResult(null);
    setImageScanning(true);

    try {
      const compressed = await compressImageToBase64(file, 800, 0.75);
      setImagePreview(compressed.previewDataUrl);
      setImageSizeKB(compressed.sizeKB);

      const scanRes = await extractVocabFromImage(
        settings.apiKey,
        settings.model,
        settings.level,
        compressed.base64,
        compressed.mimeType,
      );
      setImageScanResult(scanRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể phân tích hình ảnh lúc này.');
    } finally {
      setImageScanning(false);
    }
  };

  const clearImageScanner = () => {
    setImagePreview(null);
    setImageSizeKB(null);
    setImageScanResult(null);
  };

  const handleRateCard = (rating: SRSRating) => {
    if (!currentCard) return;
    tts.stop();
    const ratedWord = currentCard.word;
    onReviewCard(currentCard.id, rating);
    setIsFlipped(false);
    setSessionReviewed((c) => c + 1);

    if (rating === 'hard') {
      onCatActivity?.('flashcardHard', { extra: ratedWord, badge: 'Quên rồi 😓' });
    } else if (rating === 'easy') {
      onCatActivity?.('flashcardEasy', { extra: ratedWord, badge: 'Thuộc làu ✨' });
    }

    if (practiceAllMode) {
      if (cardIndex + 1 < flashcardQueue.length) {
        setCardIndex((i) => i + 1);
      } else {
        setPracticeAllMode(false);
        setCardIndex(0);
      }
    } else {
      // In due mode, the card leaves dueCards automatically when nextReviewAt moves forward
      setCardIndex(0);
    }
  };

  const handleStartQuiz = async () => {
    if (!settings.apiKey.trim()) {
      setError('Bạn chưa nhập Gemini API Key. Hãy vào Cài đặt để kết nối trước nhé!');
      return;
    }
    setError(null);
    setQuizLoading(true);
    setQuizDone(false);
    setQuizScore(0);
    setQuizStreak(0);
    setQuizIndex(0);
    setQuizSelected(null);
    setQuizChecked(false);

    try {
      const qs = await generateVocabQuiz(settings.apiKey, settings.model, settings.level, vocab);
      setQuizQuestions(qs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tạo bài tập AI.');
    } finally {
      setQuizLoading(false);
    }
  };

  const handleQuizAction = () => {
    const q = quizQuestions[quizIndex];
    if (!q || quizSelected === null) return;

    if (!quizChecked) {
      setQuizChecked(true);
      if (quizSelected === q.correctIndex) {
        setQuizScore((s) => s + 1);
        const nextStreak = quizStreak + 1;
        setQuizStreak(nextStreak);
        if (nextStreak > 0 && nextStreak % 3 === 0) {
          onCatActivity?.('quizCombo', {
            extra: String(nextStreak),
            badge: `Combo x${nextStreak} 🔥`,
          });
        }
      } else {
        setQuizStreak(0);
        onCatActivity?.('quizWrong', { badge: 'Sai mất rồi!' });
      }
      return;
    }

    if (quizIndex + 1 < quizQuestions.length) {
      setQuizIndex((i) => i + 1);
      setQuizSelected(null);
      setQuizChecked(false);
    } else {
      setQuizDone(true);
      const finalScore = quizScore;
      const xpEarned = Math.max(15, finalScore * 6 + 5);
      onAwardQuizXP(xpEarned, `Hoàn thành bài tập AI (${finalScore}/${quizQuestions.length})`);
      const passedWell = finalScore >= Math.ceil(quizQuestions.length * 0.6);
      onCatActivity?.(passedWell ? 'quizFinishHigh' : 'quizFinishLow', {
        extra: `${finalScore}/${quizQuestions.length}`,
        badge: `Xong ${finalScore}/${quizQuestions.length}`,
      });
    }
  };

  const currentQuizQ = quizQuestions[quizIndex];

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
          <BookOpen className="w-3.5 h-3.5" />
          Từ vựng & Lặp lại ngắt quãng · {settings.level}
        </div>
        <h1 className="text-2xl font-black text-slate-800 mt-1">Từ vựng, Thẻ 3D & Bài tập 🧠</h1>
      </div>

      {/* Sub-tab Switcher */}
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-200/70 rounded-2xl">
        <button
          type="button"
          onClick={() => setSubTab('deck')}
          className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-1 ${
            subTab === 'deck' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Kho từ ({vocab.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setSubTab('flashcards');
            setIsFlipped(false);
            setCardIndex(0);
          }}
          className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-1 ${
            subTab === 'flashcards' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-500'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Thẻ 3D
          {dueCards.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px]">
              {dueCards.length}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setSubTab('quiz')}
          className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-1 ${
            subTab === 'quiz' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-500'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          Bài tập AI
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-200 text-rose-700 text-xs font-bold flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
          {!settings.apiKey.trim() && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="underline font-extrabold shrink-0 cursor-pointer"
            >
              Cài đặt
            </button>
          )}
        </div>
      )}

      {/* SUB-TAB 1: VOCABULARY DECK */}
      {subTab === 'deck' && (
        <div className="space-y-4">
          {/* Manual Add with AI Enrichment */}
          <form onSubmit={handleAddWord} className="duo-card p-4 space-y-2.5">
            <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              Thêm từ mới — Gemini tự điền IPA, nghĩa & câu ví dụ
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newWord}
                onChange={(e) => {
                  setNewWord(e.target.value);
                  setError(null);
                }}
                placeholder="Nhập từ hoặc cụm từ (vd: resilient, get over)..."
                className="flex-1 min-w-0 px-3.5 py-2.5 rounded-2xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none text-sm font-semibold bg-slate-50 focus:bg-white"
              />
              <Button3D
                type="submit"
                variant="emerald"
                size="md"
                disabled={adding || !newWord.trim()}
                className="shrink-0"
              >
                {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                {adding ? 'Đang tra...' : 'Thêm'}
              </Button3D>
            </div>
          </form>

          {/* Image-to-Vocabulary Multimodal Scanner */}
          <div className="rounded-3xl bg-gradient-to-br from-sky-50 via-white to-amber-50 border-2 border-sky-200 shadow-[0_3px_0_0_#bae6fd] p-4 space-y-3">
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => void handleImageFileSelected(e)}
              className="hidden"
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleImageFileSelected(e)}
              className="hidden"
            />

            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold text-sky-800 flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-sky-600" />
                  Quét hình ảnh lấy từ vựng (1 lượt AI → 5–8 từ)
                </p>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  Chụp đồ vật, thực đơn, trang sách hay đường phố — ảnh tự nén nhỏ để tiết kiệm tối đa token!
                </p>
              </div>
              {(imagePreview || imageScanResult) && !imageScanning && (
                <button
                  type="button"
                  onClick={clearImageScanner}
                  className="w-7 h-7 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-slate-600 flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="Đóng kết quả quét ảnh"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button3D
                type="button"
                variant="sky"
                size="sm"
                disabled={imageScanning}
                onClick={() => cameraInputRef.current?.click()}
              >
                <Camera className="w-4 h-4" />
                Chụp ảnh
              </Button3D>
              <Button3D
                type="button"
                variant="outline"
                size="sm"
                disabled={imageScanning}
                onClick={() => galleryInputRef.current?.click()}
              >
                <ImagePlus className="w-4 h-4 text-amber-500" />
                Chọn từ thư viện
              </Button3D>
            </div>

            {/* Scanning preview + spinner */}
            {imageScanning && (
              <div className="flex items-center gap-3 bg-white rounded-2xl p-3 border-2 border-sky-100">
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Ảnh đang quét"
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                )}
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 font-extrabold text-sky-700">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Gemini đang nhìn ảnh & rút từ vựng...
                  </div>
                  {imageSizeKB && (
                    <p className="text-[11px] text-slate-500 font-medium">
                      Đã nén siêu nhẹ còn ~{imageSizeKB} KB (tiết kiệm token)
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Scan Results */}
            {imageScanResult && !imageScanning && (
              <div className="space-y-3 pt-1">
                <div className="flex items-start gap-3 bg-white rounded-2xl p-3 border-2 border-sky-100">
                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt="Ảnh đã quét"
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0 text-xs space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-extrabold text-slate-800 leading-snug">
                        {imageScanResult.sceneSummaryEn}
                      </p>
                      <button
                        type="button"
                        onClick={() => tts.speak(imageScanResult.sceneSummaryEn, 'img-scene')}
                        className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 cursor-pointer"
                        title="Nghe mô tả ảnh"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500 font-medium">
                      🇻🇳 {imageScanResult.sceneSummaryVi}
                    </p>
                  </div>
                </div>

                {(() => {
                  const unsavedItems = imageScanResult.items.filter((item) => !hasWord(item.word));
                  return unsavedItems.length > 0 ? (
                    <Button3D
                      type="button"
                      variant="emerald"
                      size="md"
                      fullWidth
                      onClick={() => onAddBulkWords(unsavedItems, 'image')}
                    >
                      <BookmarkPlus className="w-4 h-4" />
                      Lưu tất cả {unsavedItems.length} từ mới vào kho (0 thêm token!)
                    </Button3D>
                  ) : (
                    <div className="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-emerald-700 text-center flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Đã lưu toàn bộ từ vựng trong ảnh vào kho của bạn!
                    </div>
                  );
                })()}

                <div className="space-y-2">
                  {imageScanResult.items.map((item, idx) => {
                    const alreadySaved = hasWord(item.word);
                    return (
                      <div
                        key={idx}
                        className="bg-white rounded-2xl p-3 border border-slate-200 space-y-1 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-black text-sm text-slate-800">{item.word}</span>
                              <span className="px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[10px] font-extrabold border border-amber-200">
                                {item.partOfSpeech}
                              </span>
                              <span className="font-mono text-[11px] text-slate-400">{item.ipa}</span>
                            </div>
                            <p className="font-bold text-emerald-700 mt-0.5">{item.meaningVi}</p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => tts.speak(item.word, `scan-w-${idx}`)}
                              className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center cursor-pointer"
                              title="Nghe phát âm"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={alreadySaved}
                              onClick={() => onAddBulkWords([item], 'image')}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border cursor-pointer ${
                                alreadySaved
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 cursor-default'
                                  : 'bg-sky-500 border-sky-600 text-white hover:bg-sky-400 active:scale-95'
                              }`}
                            >
                              {alreadySaved ? (
                                <>
                                  <BookmarkCheck className="w-3.5 h-3.5" /> Đã lưu
                                </>
                              ) : (
                                <>
                                  <BookmarkPlus className="w-3.5 h-3.5" /> Lưu
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-600 italic">"{item.exampleEn}"</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Search, Due Filter & Hide Meaning Toggle */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="relative flex-1 min-w-[130px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm từ vựng..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-200 bg-white text-xs font-semibold focus:border-sky-400 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setOnlyDue((v) => !v)}
                className={`px-2.5 py-2 rounded-xl border-2 text-xs font-extrabold whitespace-nowrap cursor-pointer shrink-0 ${
                  onlyDue
                    ? 'bg-rose-50 border-rose-300 text-rose-600'
                    : 'bg-white border-slate-200 text-slate-500'
                }`}
              >
                Đến hạn ({dueCards.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setHideMeanings((v) => {
                    const next = !v;
                    if (!next) setRevealedCardIds({});
                    return next;
                  });
                }}
                title="Ẩn nghĩa tiếng Việt để tự kiểm tra trí nhớ"
                className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border-2 text-xs font-extrabold whitespace-nowrap cursor-pointer shrink-0 transition-colors ${
                  hideMeanings
                    ? 'bg-amber-50 border-amber-400 text-amber-800'
                    : 'bg-white border-slate-200 text-slate-500 hover:border-amber-300'
                }`}
              >
                {hideMeanings ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{hideMeanings ? 'Đang ẩn' : 'Ẩn nghĩa'}</span>
              </button>
            </div>
            {hideMeanings && (
              <p className="text-[11px] font-bold text-amber-800 bg-amber-50/90 border border-amber-200 rounded-xl px-3 py-1.5">
                👁️ Chế độ tự kiểm tra đang bật — chạm vào ô bị che trên từng từ để xem nghĩa!
              </p>
            )}
          </div>

          {/* Card List */}
          {filteredDeck.length === 0 ? (
            <div className="duo-card p-8 text-center space-y-2">
              <p className="text-3xl">📚</p>
              <p className="text-sm font-extrabold text-slate-700">Chưa có từ nào khớp bộ lọc</p>
              <p className="text-xs text-slate-500">
                Thêm từ ở ô trên hoặc bấm nút "Lưu từ" trực tiếp trong tab Luyện nói / Luyện viết!
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredDeck.map((card) => {
                const reviewMeta = formatNextReview(card.nextReviewAt);
                const isMeaningHidden = hideMeanings && !revealedCardIds[card.id];
                const isSpeakingExample = tts.speakingId === `ex-${card.id}`;
                const toggleReveal = () =>
                  setRevealedCardIds((prev) => ({ ...prev, [card.id]: !prev[card.id] }));

                return (
                  <div key={card.id} className="duo-card p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-black text-slate-800">{card.word}</h3>
                          <span className="px-2 py-0.5 rounded-lg bg-sky-50 text-sky-700 text-[10px] font-extrabold border border-sky-200">
                            {card.partOfSpeech}
                          </span>
                          <span className="text-xs font-mono text-slate-400">{card.ipa}</span>
                        </div>
                        {isMeaningHidden ? (
                          <button
                            type="button"
                            onClick={toggleReveal}
                            className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#F5E7CA] hover:bg-[#EDD8B0] border border-dashed border-[#C7A97C] text-xs font-extrabold text-[#6E5340] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#8A5A2B]" />
                            Chạm để hiện nghĩa
                          </button>
                        ) : (
                          <p
                            onClick={hideMeanings ? toggleReveal : undefined}
                            className={`text-sm font-bold text-emerald-700 mt-0.5 ${
                              hideMeanings ? 'cursor-pointer' : ''
                            }`}
                          >
                            {card.meaningVi}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => tts.speak(card.word, `word-${card.id}`)}
                          className={`w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer transition-colors ${
                            tts.speakingId === `word-${card.id}`
                              ? 'bg-sky-500 text-white'
                              : 'bg-sky-50 text-sky-600 hover:bg-sky-100'
                          }`}
                          title="Nghe phát âm từ"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteWord(card.id)}
                          className="w-8 h-8 rounded-xl bg-slate-50 text-slate-400 hover:bg-rose-50 hover:text-rose-500 flex items-center justify-center cursor-pointer"
                          title="Xóa từ này"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100 space-y-1 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-slate-700 leading-relaxed">
                          "{card.exampleEn}"
                        </p>
                        <button
                          type="button"
                          onClick={() => tts.speak(card.exampleEn, `ex-${card.id}`, settings.ttsRate)}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                            isSpeakingExample
                              ? 'bg-emerald-500 text-white'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/70'
                          }`}
                          title="Nghe đọc cả câu ví dụ"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {isMeaningHidden ? (
                        <button
                          type="button"
                          onClick={toggleReveal}
                          className="text-[11px] font-bold text-[#8E735E] underline decoration-dashed cursor-pointer"
                        >
                          (Đã ẩn dịch câu ví dụ — chạm để xem)
                        </button>
                      ) : (
                        <p className="text-slate-500">{card.exampleVi}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span
                        className={`px-2 py-0.5 rounded-lg ${
                          reviewMeta.isDue
                            ? 'bg-rose-50 text-rose-600'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {reviewMeta.label}
                      </span>
                      <span className="text-slate-400">
                        Mức {card.level} · Đã ôn {card.repetitions} lần
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: 3D FLIP FLASHCARDS (SRS) */}
      {subTab === 'flashcards' && (
        <div className="space-y-4">
          {!currentCard ? (
            <div className="duo-card p-7 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl">
                🎉
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-black text-slate-800">
                  {sessionReviewed > 0
                    ? `Hoàn thành xuất sắc! Đã ôn ${sessionReviewed} thẻ`
                    : 'Không có thẻ nào đến hạn ngay lúc này!'}
                </h2>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  Hệ thống lặp lại ngắt quãng sẽ tự động nhắc bạn khi tới thời điểm vàng để ghi nhớ sâu.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {vocab.length > 0 && (
                  <Button3D
                    variant="sky"
                    size="md"
                    onClick={() => {
                      setPracticeAllMode(true);
                      setCardIndex(0);
                      setIsFlipped(false);
                    }}
                  >
                    <RotateCw className="w-4 h-4" />
                    Ôn tự do cả {vocab.length} thẻ
                  </Button3D>
                )}
                <Button3D variant="emerald" size="md" onClick={() => setSubTab('quiz')}>
                  <Zap className="w-4 h-4" />
                  Làm bài tập AI 5 câu
                </Button3D>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 px-1">
                <span>
                  {practiceAllMode
                    ? `Chế độ ôn tự do · Thẻ ${cardIndex + 1}/${flashcardQueue.length}`
                    : `Còn ${flashcardQueue.length} thẻ đến hạn ôn`}
                </span>
                <span className="text-emerald-600">Chạm thẻ để lật 3D</span>
              </div>

              {/* 3D Flip Card */}
              <div
                className="perspective-1000 w-full h-80 flashcard-3d-box cursor-pointer select-none"
                onClick={() => setIsFlipped((f) => !f)}
              >
                <div
                  className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* FRONT FACE */}
                  <div className="absolute inset-0 backface-hidden rounded-3xl bg-white border-2 border-b-[6px] border-emerald-300 shadow-md p-6 flex flex-col items-center justify-between text-center">
                    <div className="w-full flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-extrabold border border-emerald-200">
                        {currentCard.level} · {currentCard.partOfSpeech}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          tts.speak(currentCard.word, `fc-front-${currentCard.id}`);
                        }}
                        className="w-10 h-10 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-700 flex items-center justify-center cursor-pointer active:scale-95"
                        title="Nghe phát âm"
                      >
                        <Volume2 className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      <h2 className="text-3xl sm:text-4xl font-black text-slate-800 tracking-tight">
                        {currentCard.word}
                      </h2>
                      <p className="text-base font-mono font-bold text-sky-600">{currentCard.ipa}</p>
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-400">
                      <RotateCw className="w-3.5 h-3.5" />
                      Chạm vào thẻ để lật xem nghĩa
                    </div>
                  </div>

                  {/* BACK FACE */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-sky-50 border-2 border-b-[6px] border-sky-300 shadow-md p-5 flex flex-col justify-between gap-2.5 overflow-y-auto">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-extrabold text-slate-400 uppercase">Nghĩa tiếng Việt</p>
                        <h3 className="text-xl font-black text-emerald-700 mt-0.5">
                          {currentCard.meaningVi}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          tts.speak(currentCard.exampleEn, `fc-ex-${currentCard.id}`);
                        }}
                        className="w-10 h-10 rounded-2xl bg-emerald-100 hover:bg-emerald-200 text-emerald-700 flex items-center justify-center shrink-0 cursor-pointer"
                        title="Nghe câu ví dụ"
                      >
                        <Volume2 className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="bg-white rounded-2xl p-4 border-2 border-slate-100 space-y-1.5">
                      <p className="text-[11px] font-extrabold text-sky-600 uppercase">Ví dụ sát ngữ cảnh</p>
                      <p className="text-sm font-bold text-slate-800 leading-relaxed">
                        "{currentCard.exampleEn}"
                      </p>
                      <p className="text-xs text-slate-500 font-medium">{currentCard.exampleVi}</p>
                    </div>

                    <p className="text-[11px] font-bold text-center text-slate-400">
                      Chọn mức độ ghi nhớ của bạn bên dưới 👇
                    </p>
                  </div>
                </div>
              </div>

              {/* Dual-Mode Pronunciation Practice Bar (Works on BOTH iOS & Android!) */}
              <div className="duo-card p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#5C4033] flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5 text-[#739E53]" />
                    Tập phát âm: <span className="text-[#4A3425]">"{currentCard.word}"</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => tts.speak(currentCard.word, `fc-slow-${currentCard.id}`, 0.72)}
                    className="text-[11px] font-extrabold text-sky-700 bg-sky-50 hover:bg-sky-100 px-2 py-0.5 rounded-lg border border-sky-200 cursor-pointer"
                  >
                    🐢 Nghe chậm
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {/* Mode 1: Instant 0-token Web Speech API */}
                  <button
                    type="button"
                    disabled={recorder.isRecording || pronCheckingAI}
                    onClick={handleToggleQuickPron}
                    className={`py-2.5 px-2.5 rounded-2xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-45 ${
                      stt.isListening
                        ? 'bg-sky-500 border-sky-600 text-white animate-pulse'
                        : 'bg-[#EEF6E4] border-[#B8D49D] text-[#3F6924] hover:bg-[#E2F0D3]'
                    }`}
                  >
                    {stt.isListening ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-white" />
                        <span>Dừng & Chấm</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5" />
                        <span>Đọc nhanh · 0đ</span>
                      </>
                    )}
                  </button>

                  {/* Mode 2: Gemini Audio Deep Check (works reliably on iOS Safari PWA & Android!) */}
                  <button
                    type="button"
                    disabled={stt.isListening || pronCheckingAI}
                    onClick={() => void handleToggleAIPron()}
                    className={`py-2.5 px-2.5 rounded-2xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-45 ${
                      recorder.isRecording
                        ? 'bg-rose-500 border-rose-600 text-white animate-pulse'
                        : 'bg-[#FFF6E2] border-[#E0BE86] text-[#8A5416] hover:bg-[#FAEBCC]'
                    }`}
                  >
                    {pronCheckingAI ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>AI đang nghe...</span>
                      </>
                    ) : recorder.isRecording ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-white" />
                        <span>Gửi AI (0:{String(recorder.durationSec).padStart(2, '0')})</span>
                      </>
                    ) : (
                      <>
                        <AudioLines className="w-3.5 h-3.5" />
                        <span>AI nghe kỹ ✨</span>
                      </>
                    )}
                  </button>
                </div>

                {stt.isListening && (
                  <p className="text-[11px] font-bold text-sky-700 bg-sky-50 border border-sky-200 rounded-xl px-2.5 py-1.5">
                    🎙️ Đang nghe bạn đọc "{currentCard.word}"...{' '}
                    {stt.transcript ? `("${stt.transcript}")` : 'Nói rõ rồi bấm Dừng & Chấm nhé!'}
                  </p>
                )}

                {recorder.isRecording && (
                  <p className="text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">
                    🔴 Đang ghi âm giọng thật (hỗ trợ cả iPhone & Android) — đọc rõ từ rồi bấm Gửi AI!
                  </p>
                )}

                {(pronError || stt.error || recorder.error) && (
                  <p className="text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">
                    {pronError || stt.error || recorder.error}
                  </p>
                )}

                {pronResult && (
                  <div
                    className={`rounded-xl p-2.5 border-2 text-xs space-y-1 ${
                      pronResult.passed
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-950'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black">
                        {pronResult.passed ? '🎉 Phát âm chuẩn!' : '🔁 Cần chỉnh nhẹ'} ({pronResult.score}/100)
                      </span>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white/80 text-slate-600">
                        {pronResult.mode === 'ai' ? 'AI Audio' : 'Nhanh 0 token'}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold">
                      Nghe được: <span className="font-extrabold">"{pronResult.heard}"</span>
                    </p>
                    <p className="text-[11px] font-medium leading-snug">{pronResult.tipVi}</p>
                  </div>
                )}
              </div>

              {/* SRS Rating Controls */}
              {isFlipped ? (
                <div className="grid grid-cols-3 gap-2.5">
                  <Button3D variant="rose" size="md" onClick={() => handleRateCard('hard')} className="flex-col gap-0.5 py-3">
                    <span>Khó 😓</span>
                    <span className="text-[10px] font-semibold opacity-90">Ôn sau 10p</span>
                  </Button3D>
                  <Button3D variant="sky" size="md" onClick={() => handleRateCard('good')} className="flex-col gap-0.5 py-3">
                    <span>Bình thường 👍</span>
                    <span className="text-[10px] font-semibold opacity-90">1–3 ngày</span>
                  </Button3D>
                  <Button3D variant="emerald" size="md" onClick={() => handleRateCard('easy')} className="flex-col gap-0.5 py-3">
                    <span>Dễ 🤩</span>
                    <span className="text-[10px] font-semibold opacity-90">4+ ngày</span>
                  </Button3D>
                </div>
              ) : (
                <Button3D variant="sky" size="lg" fullWidth onClick={() => setIsFlipped(true)}>
                  <RotateCw className="w-4 h-4" />
                  Lật thẻ xem đáp án
                </Button3D>
              )}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: AI GENERATED VOCAB QUIZ */}
      {subTab === 'quiz' && (
        <div className="space-y-4">
          {quizLoading ? (
            <div className="duo-card p-12 flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
              <p className="font-extrabold text-slate-800">
                Gemini đang soạn 5 câu bài tập từ kho từ vựng của bạn...
              </p>
              <p className="text-xs text-slate-500">
                Gồm trắc nghiệm ngữ nghĩa & điền từ vào chỗ trống chuẩn {settings.level}
              </p>
            </div>
          ) : quizQuestions.length === 0 ? (
            <div className="duo-card p-6 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center text-3xl shadow-sm">
                ⚡
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-black text-slate-800">Tạo bài tập AI thông minh</h2>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  Dựa trên <strong>{vocab.length} từ</strong> bạn đang học (và trình độ{' '}
                  <strong>{settings.level}</strong>), Gemini sẽ tự sinh 5 câu trắc nghiệm & điền từ giúp bạn nhớ sâu tức thì!
                </p>
              </div>
              <Button3D variant="emerald" size="lg" fullWidth onClick={() => void handleStartQuiz()}>
                <Sparkles className="w-5 h-5" />
                Tạo bài tập AI (5 câu)
              </Button3D>
            </div>
          ) : quizDone ? (
            <div className="duo-card p-6 text-center space-y-4">
              <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-emerald-400 to-amber-400 flex items-center justify-center text-white shadow-md">
                <Trophy className="w-10 h-10" />
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-black text-slate-800">
                  Điểm số: {quizScore}/{quizQuestions.length} 🎯
                </h2>
                <p className="text-xs text-slate-600 font-semibold">
                  {quizScore >= 4
                    ? 'Quá đỉnh! Bạn nắm rất vững bộ từ vựng này rồi!'
                    : 'Cố lên nhé! Ôn thêm Flashcard 3D rồi thử lại lượt mới để đạt 5/5!'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Button3D variant="outline" size="md" onClick={() => setSubTab('flashcards')}>
                  Ôn Flashcard 3D
                </Button3D>
                <Button3D variant="emerald" size="md" onClick={() => void handleStartQuiz()}>
                  <Sparkles className="w-4 h-4" />
                  Tạo lượt mới
                </Button3D>
              </div>
            </div>
          ) : (
            currentQuizQ && (
              <div className="duo-card p-5 space-y-4">
                {/* Progress */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-3.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 to-sky-500 rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.round(
                          ((quizIndex + (quizChecked ? 1 : 0)) / quizQuestions.length) * 100,
                        )}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-extrabold text-slate-500">
                    {quizIndex + 1}/{quizQuestions.length}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-xl bg-sky-100 text-sky-700 text-[11px] font-extrabold">
                    {currentQuizQ.type === 'fill-blank' ? 'Điền từ vào chỗ trống' : 'Trắc nghiệm ngữ cảnh'}
                  </span>
                  <span className="text-xs font-extrabold text-amber-600">
                    Đúng: {quizScore}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <p className="text-base font-extrabold text-slate-800 leading-relaxed">
                    {currentQuizQ.prompt}
                  </p>
                  {currentQuizQ.contextVi && (
                    <p className="text-xs text-slate-500 font-medium">💡 Gợi ý: {currentQuizQ.contextVi}</p>
                  )}
                </div>

                <div className="space-y-2.5">
                  {currentQuizQ.options.map((opt, idx) => {
                    const isSelected = quizSelected === idx;
                    const isCorrect = idx === currentQuizQ.correctIndex;
                    let cls =
                      'bg-white border-slate-200 text-slate-700 hover:border-sky-300 hover:bg-sky-50/40';
                    if (quizChecked) {
                      if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                      else if (isSelected) cls = 'bg-rose-50 border-rose-400 text-rose-800';
                      else cls = 'bg-slate-50 border-slate-200 text-slate-400';
                    } else if (isSelected) {
                      cls = 'bg-sky-50 border-sky-500 text-sky-900 ring-2 ring-sky-200';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={quizChecked}
                        onClick={() => setQuizSelected(idx)}
                        className={`w-full text-left p-3.5 rounded-2xl border-2 border-b-4 font-bold text-sm transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 text-xs font-extrabold flex items-center justify-center shrink-0">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{opt}</span>
                        </span>
                        {quizChecked && isCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        )}
                        {quizChecked && isSelected && !isCorrect && (
                          <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {quizChecked && (
                  <div
                    className={`p-3.5 rounded-2xl border-2 text-xs font-semibold leading-relaxed ${
                      quizSelected === currentQuizQ.correctIndex
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    <p className="font-extrabold mb-0.5">
                      {quizSelected === currentQuizQ.correctIndex
                        ? 'Chính xác tuyệt đối! 🎉'
                        : `Đáp án đúng: ${currentQuizQ.options[currentQuizQ.correctIndex]}`}
                    </p>
                    <p>{currentQuizQ.explanationVi}</p>
                  </div>
                )}

                <Button3D
                  variant={quizChecked ? 'emerald' : 'sky'}
                  size="lg"
                  fullWidth
                  disabled={quizSelected === null}
                  onClick={handleQuizAction}
                >
                  {quizChecked
                    ? quizIndex + 1 === quizQuestions.length
                      ? 'Hoàn thành & Nhận XP'
                      : 'Câu tiếp theo'
                    : 'Kiểm tra đáp án'}
                  <ArrowRight className="w-4 h-4" />
                </Button3D>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
};
