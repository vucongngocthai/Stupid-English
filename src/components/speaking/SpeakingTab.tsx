import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  AudioLines,
  CheckCircle2,
  Languages,
  Loader2,
  Mic,
  Send,
  Sparkles,
  Square,
  Turtle,
  Volume2,
  X,
} from 'lucide-react';
import { DEFAULT_CAT_NAME } from '../../constants/catCamp';
import { SPEAKING_SCENARIOS } from '../../constants/learning';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { useSpeechRecognition, type SpeechLang } from '../../hooks/useSpeechRecognition';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import {
  speakingTurnAudio,
  speakingTurnText,
  startSpeakingScenario,
} from '../../services/gemini';
import type {
  CatBreedId,
  CatHatId,
  CatIslandPopup,
  CatMood,
  MispronouncedWord,
  SpeakingMessage,
  SpeakingScenario,
  UserSettings,
  VocabCard,
} from '../../types';
import { CatMiniAvatar } from '../cat/CatSprite';
import { Button3D } from '../common/Button3D';
import { SaveWordButton } from '../common/SaveWordButton';

interface SpeakingTabProps {
  settings: UserSettings;
  catBreed: CatBreedId;
  catHat: CatHatId;
  initialScenarioId?: string | null;
  onClearInitialScenario: () => void;
  hasWord: (word: string) => boolean;
  onSaveWord: (
    word: string,
    source: VocabCard['source'],
    context?: string,
  ) => Promise<{ ok: boolean; alreadyExists?: boolean; error?: string }>;
  onQuickLookup?: (word: string, contextSentence?: string) => void;
  onCatRoast?: (payload: {
    mood: CatMood;
    text: string;
    badge?: string;
    accent?: CatIslandPopup['accent'];
    durationMs?: number;
  }) => void;
  onAwardXP: (xp: number, message: string, celebrate?: boolean) => void;
  onOpenSettings: () => void;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderInteractiveRewrite(
  text: string,
  suggestedWords: string[] | undefined,
  onPickPhrase: (phrase: string) => void,
): React.ReactNode {
  const validPhrases = (suggestedWords ?? [])
    .map((w) => w.trim())
    .filter((w) => w.length >= 2)
    .sort((a, b) => b.length - a.length);

  if (validPhrases.length === 0) return text;

  const pattern = new RegExp(`(${validPhrases.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(pattern);

  return parts.map((part, i) => {
    const matched = validPhrases.find((p) => p.toLowerCase() === part.toLowerCase());
    if (!matched) return <React.Fragment key={i}>{part}</React.Fragment>;
    return (
      <button
        key={i}
        type="button"
        onClick={() => onPickPhrase(matched)}
        title="Chạm để tra nghĩa & lưu vào Kho từ vựng"
        className="inline font-extrabold text-sky-700 underline decoration-sky-400 decoration-2 underline-offset-2 hover:bg-sky-100/80 rounded px-0.5 transition-colors cursor-pointer"
      >
        {part}
      </button>
    );
  });
}

function renderPronunciationTranscript(
  text: string,
  mispronounced: MispronouncedWord[] | undefined,
  onTapWord: (mw: MispronouncedWord) => void,
): React.ReactNode {
  if (!mispronounced || mispronounced.length === 0) {
    return <span className="text-emerald-50">{text}</span>;
  }

  const map = new Map<string, MispronouncedWord>();
  for (const mw of mispronounced) {
    const key = mw.word.toLowerCase().replace(/[^a-z0-9'-]/g, '');
    if (key) map.set(key, mw);
  }

  const tokens = text.split(/(\s+)/);
  return tokens.map((token, idx) => {
    if (/^\s+$/.test(token)) return <React.Fragment key={idx}>{token}</React.Fragment>;
    const clean = token.toLowerCase().replace(/[^a-z0-9'-]/g, '');
    const hit = clean ? map.get(clean) : undefined;
    if (!hit) {
      return (
        <span key={idx} className="text-emerald-50">
          {token}
        </span>
      );
    }
    const isError = hit.severity === 'error';
    return (
      <button
        key={idx}
        type="button"
        onClick={() => onTapWord(hit)}
        title={`${hit.ipa} — ${hit.tipVi}`}
        className={`inline font-black rounded px-1 py-0.5 underline decoration-2 underline-offset-2 cursor-pointer transition-opacity hover:opacity-90 ${
          isError
            ? 'bg-rose-500/45 text-rose-50 decoration-rose-200'
            : 'bg-amber-400/35 text-amber-50 decoration-amber-200'
        }`}
      >
        {token}
      </button>
    );
  });
}

const SCENARIO_COLORS: Record<SpeakingScenario['color'], string> = {
  amber: 'bg-amber-50 border-amber-200 hover:border-amber-400',
  sky: 'bg-sky-50 border-sky-200 hover:border-sky-400',
  violet: 'bg-violet-50 border-violet-200 hover:border-violet-400',
  emerald: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400',
  rose: 'bg-rose-50 border-rose-200 hover:border-rose-400',
};

const VOLUME_BARS = [0.45, 0.75, 1, 0.85, 0.65, 0.95, 0.55];

export const SpeakingTab: React.FC<SpeakingTabProps> = ({
  settings,
  catBreed,
  catHat,
  initialScenarioId,
  onClearInitialScenario,
  hasWord,
  onSaveWord,
  onQuickLookup,
  onCatRoast,
  onAwardXP,
  onOpenSettings,
}) => {
  const [activeScenario, setActiveScenario] = useState<SpeakingScenario | null>(null);
  const [customTopic, setCustomTopic] = useState('');
  const [messages, setMessages] = useState<SpeakingMessage[]>([]);
  const [textInput, setTextInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shownTranslations, setShownTranslations] = useState<Record<string, boolean>>({});
  const [selectedPronWord, setSelectedPronWord] = useState<{
    msgId: string;
    item: MispronouncedWord;
  } | null>(null);
  const [latestHints, setLatestHints] = useState<string[]>([]);
  const [speechLang, setSpeechLang] = useState<SpeechLang>('en-US');

  const bottomRef = useRef<HTMLDivElement | null>(null);

  const tts = useTextToSpeech(settings.ttsRate);
  const recorder = useAudioRecorder();
  const stt = useSpeechRecognition();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const startScenario = async (scenario: SpeakingScenario) => {
    if (!settings.apiKey.trim()) {
      setError('Bạn chưa nhập Gemini API Key. Hãy bấm "Cài đặt" để kết nối trước nhé!');
      return;
    }
    setError(null);
    recorder.clearError();
    stt.clearError();
    tts.stop();
    setActiveScenario(scenario);
    setMessages([]);
    setLatestHints([]);
    setLoading(true);

    try {
      const opening = await startSpeakingScenario(
        settings.apiKey,
        settings.model,
        settings.level,
        scenario,
      );
      const aiMsg: SpeakingMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: opening.aiReply,
        translationVi: opening.aiReplyVi,
        suggestedWords: opening.suggestedWords,
        replyHints: opening.replyHints,
        createdAt: Date.now(),
      };
      setMessages([aiMsg]);
      setLatestHints(opening.replyHints ?? []);
      if (settings.autoPlayTTS) {
        tts.speak(aiMsg.text, aiMsg.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể bắt đầu tình huống.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialScenarioId) {
      const found = SPEAKING_SCENARIOS.find((s) => s.id === initialScenarioId);
      onClearInitialScenario();
      if (found && settings.apiKey.trim()) {
        void startScenario(found);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialScenarioId]);

  const handleStartCustomTopic = (e: React.FormEvent) => {
    e.preventDefault();
    const topic = customTopic.trim();
    if (!topic) return;
    const customScenario: SpeakingScenario = {
      id: `custom-${Date.now()}`,
      titleVi: topic,
      subtitleVi: 'Chủ đề nhập vai tự chọn',
      emoji: '🎭',
      roleAi: `a natural, engaging English speaking partner in the scenario: "${topic}"`,
      contextEn: `Roleplay the custom situation requested by the learner: "${topic}". Stay naturally in character and encourage conversation.`,
      color: 'emerald',
    };
    setCustomTopic('');
    void startScenario(customScenario);
  };

  const handleSendText = async (overrideText?: string) => {
    const content = (overrideText ?? textInput).trim();
    if (!content || !activeScenario || loading) return;

    if (stt.isListening) {
      stt.stopListening();
    }
    setError(null);
    setTextInput('');
    tts.stop();

    const userMsg: SpeakingMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: content,
      createdAt: Date.now(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const res = await speakingTurnText(
        settings.apiKey,
        settings.model,
        settings.level,
        activeScenario,
        messages,
        content,
        { catName: settings.catName, sassLevel: settings.catSassLevel },
      );

      const aiMsg: SpeakingMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: res.aiReply,
        translationVi: res.aiReplyVi,
        naturalRewrite: res.naturalRewrite,
        isAlreadyNatural: res.isAlreadyNatural,
        explanationVi: res.explanationVi,
        suggestedWords: res.suggestedWords,
        replyHints: res.replyHints,
        catRoastVi: res.catRoastVi,
        createdAt: Date.now(),
      };

      setMessages((prev) => [...prev, aiMsg]);
      setLatestHints(res.replyHints ?? []);
      onAwardXP(10, 'Luyện hội thoại AI');
      if (res.catRoastVi) {
        const mood: CatMood = res.isAlreadyNatural
          ? 'happy'
          : settings.catSassLevel === 'gentle'
            ? 'smug'
            : settings.catSassLevel === 'savage'
              ? 'scream'
              : 'sideeye';
        onCatRoast?.({
          mood,
          text: res.catRoastVi,
          badge: res.isAlreadyNatural ? 'Nói tự nhiên ✨' : 'Góp ý Speaking',
          accent: res.isAlreadyNatural ? 'emerald' : 'warm',
          durationMs: 4200,
        });
      }
      if (settings.autoPlayTTS) {
        tts.speak(aiMsg.text, aiMsg.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi khi gửi câu trả lời.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAudioRecording = async () => {
    if (!activeScenario || loading) return;
    setError(null);
    stt.clearError();
    tts.stop();

    if (!recorder.isRecording) {
      await recorder.startRecording();
      return;
    }

    const audio = await recorder.stopRecording();
    if (!audio) return;

    setLoading(true);
    try {
      const res = await speakingTurnAudio(
        settings.apiKey,
        settings.model,
        settings.level,
        activeScenario,
        messages,
        audio.base64,
        audio.mimeType,
        latestHints,
        { catName: settings.catName, sassLevel: settings.catSassLevel },
      );

      const userMsg: SpeakingMessage = {
        id: `user-audio-${Date.now()}`,
        sender: 'user',
        text: res.userTranscript,
        isAudioTurn: true,
        pronunciation: res.pronunciation,
        createdAt: Date.now(),
      };

      const aiMsg: SpeakingMessage = {
        id: `ai-${Date.now() + 1}`,
        sender: 'ai',
        text: res.aiReply,
        translationVi: res.aiReplyVi,
        naturalRewrite: res.naturalRewrite,
        isAlreadyNatural: res.isAlreadyNatural,
        explanationVi: res.explanationVi,
        suggestedWords: res.suggestedWords,
        replyHints: res.replyHints,
        catRoastVi: res.catRoastVi,
        createdAt: Date.now() + 1,
      };

      setMessages((prev) => [...prev, userMsg, aiMsg]);
      setLatestHints(res.replyHints ?? []);
      const isGreatScore = res.pronunciation.score >= 80;
      onAwardXP(isGreatScore ? 20 : 15, `Chấm phát âm ${res.pronunciation.score}/100`, isGreatScore);
      if (res.catRoastVi) {
        const mood: CatMood =
          res.pronunciation.score >= 82
            ? 'happy'
            : res.pronunciation.score >= 65
              ? 'smug'
              : settings.catSassLevel === 'savage'
                ? 'scream'
                : 'sideeye';
        onCatRoast?.({
          mood,
          text: res.catRoastVi,
          badge: `Phát âm ${res.pronunciation.score}/100`,
          accent: isGreatScore ? 'emerald' : res.pronunciation.score >= 60 ? 'amber' : 'rose',
          durationMs: 4500,
        });
      }
      if (settings.autoPlayTTS) {
        tts.speak(aiMsg.text, aiMsg.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể phân tích bản ghi âm lúc này.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleQuickSTT = () => {
    if (loading || recorder.isRecording) return;
    setError(null);
    recorder.clearError();
    tts.stop();

    if (stt.isListening) {
      stt.stopListening();
      return;
    }

    // Stream live transcript into textInput so the user can pause, review/edit, then hit Send
    stt.startListening((liveText) => {
      setTextInput(liveText);
    }, speechLang);
  };

  const toggleTranslation = (id: string) => {
    setShownTranslations((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activeError = error || recorder.error || stt.error;

  // VIEW 1: Scenario Picker
  if (!activeScenario) {
    return (
      <div className="space-y-4 pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-100 text-sky-700 text-xs font-extrabold">
            <Mic className="w-3.5 h-3.5" />
            Luyện nói thích ứng · Level {settings.level}
          </div>
          <h1 className="text-2xl font-black text-slate-800">Chọn tình huống nhập vai 🎙️</h1>
          <p className="text-xs text-slate-500 font-medium leading-relaxed">
            Dùng <strong>Ghi âm chấm phát âm</strong> để Gemini nghe trực tiếp giọng Việt cực chuẩn, chấm điểm ngữ điệu & sửa cách nói tự nhiên.
          </p>
        </div>

        {activeError && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-200 text-rose-700 text-xs font-bold flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{activeError}</span>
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

        <div className="grid grid-cols-1 gap-3">
          {SPEAKING_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => void startScenario(sc)}
              className={`w-full p-4 rounded-2xl border-2 border-b-4 text-left transition-all active:translate-y-0.5 flex items-center gap-3.5 cursor-pointer ${SCENARIO_COLORS[sc.color]}`}
            >
              <div className="w-12 h-12 rounded-2xl bg-white shadow-xs flex items-center justify-center text-2xl shrink-0">
                {sc.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-extrabold text-slate-800 text-base leading-tight">
                  {sc.titleVi}
                </h3>
                <p className="text-xs text-slate-600 font-medium mt-0.5">{sc.subtitleVi}</p>
              </div>
              <span className="text-xs font-extrabold text-slate-500 bg-white/80 px-2.5 py-1 rounded-xl shrink-0">
                Bắt đầu
              </span>
            </button>
          ))}
        </div>

        {/* Custom Topic Input */}
        <form onSubmit={handleStartCustomTopic} className="duo-card p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-500" />
            <h3 className="text-sm font-extrabold text-slate-800">Tự nhập chủ đề bất kỳ</h3>
          </div>
          <p className="text-xs text-slate-500">
            Ví dụ: "Đặt phòng khách sạn ở London", "Thuyết trình dự án IT", "Khám bác sĩ"...
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="Nhập tình huống bạn muốn luyện..."
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-2xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none text-sm font-semibold bg-slate-50 focus:bg-white"
            />
            <Button3D type="submit" variant="emerald" size="md" disabled={!customTopic.trim()}>
              Vào vai
            </Button3D>
          </div>
        </form>
      </div>
    );
  }

  // VIEW 2: Active Roleplay Chat Room
  return (
    <div className="flex flex-col h-[calc(100dvh-136px)]">
      {/* Compact Scenario Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-slate-100 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              tts.stop();
              recorder.cancelRecording();
              stt.stopListening();
              setActiveScenario(null);
            }}
            className="w-9 h-9 rounded-xl bg-white border-2 border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-600 shrink-0 cursor-pointer"
            aria-label="Quay lại chọn tình huống"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span>{activeScenario.emoji}</span>
              <h2 className="font-extrabold text-slate-800 text-sm truncate">
                {activeScenario.titleVi}
              </h2>
            </div>
            <p className="text-[11px] font-bold text-slate-400">
              AI gia sư · Level {settings.level}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void startScenario(activeScenario)}
          disabled={loading}
          className="text-xs font-extrabold text-sky-600 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-xl border border-sky-200 cursor-pointer shrink-0"
        >
          Làm mới
        </button>
      </div>

      {/* Error Alert */}
      {activeError && (
        <div className="mt-2 p-3 rounded-2xl bg-rose-50 border-2 border-rose-200 text-rose-700 text-xs font-bold flex items-start justify-between gap-2 shrink-0">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{activeError}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setError(null);
              recorder.clearError();
              stt.clearError();
            }}
            className="text-rose-400 hover:text-rose-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto py-3 space-y-4 pr-0.5">
        {messages.map((msg) => {
          const isAI = msg.sender === 'ai';
          const isSpeakingNormal = tts.speakingId === msg.id;
          const isSpeakingSlow = tts.speakingId === `${msg.id}-slow`;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isAI ? 'items-start' : 'items-end'} space-y-2`}
            >
              {/* Main Chat Bubble */}
              <div
                className={`max-w-[90%] rounded-3xl px-4 py-3 text-sm leading-relaxed shadow-xs ${
                  isAI
                    ? 'bg-white border-2 border-slate-200 text-slate-800 rounded-tl-md'
                    : 'bg-sky-500 text-white rounded-tr-md border-b-4 border-sky-600'
                }`}
              >
                {msg.isAudioTurn && (
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide bg-white/20 px-2 py-0.5 rounded-full">
                      <AudioLines className="w-3 h-3" />
                      Ghi âm giọng nói
                    </div>
                    {msg.pronunciation && msg.pronunciation.mispronouncedWords.length > 0 && (
                      <span className="text-[10px] font-bold text-white/85">
                        Chạm từ vàng/đỏ để sửa
                      </span>
                    )}
                  </div>
                )}
                <p className="font-semibold">
                  {!isAI && msg.isAudioTurn && msg.pronunciation
                    ? renderPronunciationTranscript(
                        msg.text,
                        msg.pronunciation.mispronouncedWords,
                        (mw) => {
                          setSelectedPronWord({ msgId: msg.id, item: mw });
                          tts.speak(mw.word, `tap-mw-${msg.id}-${mw.word}`, 0.82);
                        },
                      )
                    : isAI && msg.suggestedWords?.length
                      ? renderInteractiveRewrite(msg.text, msg.suggestedWords, (phrase) =>
                          onQuickLookup?.(phrase, msg.text),
                        )
                      : msg.text}
                </p>

                {/* Inline Popover when tapping a highlighted Amber/Red word in transcript */}
                {!isAI && selectedPronWord?.msgId === msg.id && (
                  <div className="mt-2 p-2.5 rounded-2xl bg-white text-slate-800 shadow-sm flex items-start justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            selectedPronWord.item.severity === 'error'
                              ? 'bg-rose-500'
                              : 'bg-amber-400'
                          }`}
                        />
                        <span className="font-black text-slate-900">
                          {selectedPronWord.item.word}
                        </span>
                        <span className="font-mono text-[11px] text-sky-600">
                          {selectedPronWord.item.ipa}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 font-medium mt-0.5 leading-snug">
                        {selectedPronWord.item.tipVi}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          tts.speak(selectedPronWord.item.word, `pop-mw-${msg.id}`, 0.8)
                        }
                        className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center cursor-pointer"
                        title="Nghe lại từ chuẩn"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedPronWord(null)}
                        className="w-6 h-6 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Translation toggle for AI */}
                {isAI && shownTranslations[msg.id] && msg.translationVi && (
                  <p className="mt-2 pt-2 border-t border-slate-100 text-xs text-slate-500 font-medium italic">
                    🇻🇳 {msg.translationVi}
                  </p>
                )}

                {/* AI Audio & Translation controls */}
                {isAI && (
                  <div className="flex items-center gap-1.5 mt-2.5 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => tts.speak(msg.text, msg.id, settings.ttsRate)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                        isSpeakingNormal
                          ? 'bg-emerald-500 text-white'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      {isSpeakingNormal ? 'Đang đọc...' : 'Nghe'}
                    </button>
                    <button
                      type="button"
                      onClick={() => tts.speak(msg.text, `${msg.id}-slow`, 0.72)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                        isSpeakingSlow
                          ? 'bg-sky-500 text-white'
                          : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                      }`}
                      title="Nghe chậm 0.72x"
                    >
                      <Turtle className="w-3.5 h-3.5" />
                      Chậm
                    </button>
                    {msg.translationVi && (
                      <button
                        type="button"
                        onClick={() => toggleTranslation(msg.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer ml-auto"
                      >
                        <Languages className="w-3.5 h-3.5" />
                        {shownTranslations[msg.id] ? 'Ẩn dịch' : 'Dịch'}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Pronunciation Assessment Card (Multimodal Audio Turn) */}
              {!isAI && msg.pronunciation && (
                <div className="w-[92%] rounded-2xl bg-gradient-to-br from-emerald-50 to-sky-50 border-2 border-emerald-200 p-3.5 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-xl font-black text-sm ${
                          msg.pronunciation.score >= 80
                            ? 'bg-emerald-500 text-white'
                            : msg.pronunciation.score >= 60
                              ? 'bg-amber-400 text-amber-950'
                              : 'bg-rose-500 text-white'
                        }`}
                      >
                        {msg.pronunciation.score}/100
                      </span>
                      <div>
                        <p className="font-extrabold text-slate-800">Đánh giá phát âm AI</p>
                        <p className="text-[11px] text-slate-500 font-semibold">
                          Ngữ điệu: {msg.pronunciation.intonationRating} · Độ mượt:{' '}
                          {msg.pronunciation.fluencyRating}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 4 Compact CEFR Skill Badges (when provided by AI) */}
                  {(msg.pronunciation.grammarLevel ||
                    msg.pronunciation.vocabLevel ||
                    msg.pronunciation.coherenceLevel ||
                    msg.pronunciation.pronunciationLevel) && (
                    <div className="grid grid-cols-4 gap-1.5 pt-0.5">
                      {[
                        { label: 'Ngữ pháp', lvl: msg.pronunciation.grammarLevel },
                        { label: 'Từ vựng', lvl: msg.pronunciation.vocabLevel },
                        { label: 'Mạch lạc', lvl: msg.pronunciation.coherenceLevel },
                        { label: 'Phát âm', lvl: msg.pronunciation.pronunciationLevel },
                      ].map(
                        (item) =>
                          item.lvl && (
                            <div
                              key={item.label}
                              className="bg-white/90 border border-emerald-200/80 rounded-xl py-1.5 px-1 text-center"
                            >
                              <p className="text-[9.5px] font-bold text-slate-500 truncate">
                                {item.label}
                              </p>
                              <p className="text-xs font-black text-emerald-700 leading-tight mt-0.5">
                                {item.lvl}
                              </p>
                            </div>
                          ),
                      )}
                    </div>
                  )}

                  <p className="text-slate-700 font-medium leading-relaxed">
                    {msg.pronunciation.commentVi}
                  </p>

                  {msg.pronunciation.mispronouncedWords?.length > 0 && (
                    <div className="space-y-1.5 pt-1 border-t border-emerald-200/70">
                      <p className="text-[11px] font-extrabold text-emerald-800 flex items-center gap-2 flex-wrap">
                        <span>Từ cần chú ý:</span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700">
                          <span className="w-2 h-2 rounded-full bg-amber-400" /> Hơi mờ
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700">
                          <span className="w-2 h-2 rounded-full bg-rose-500" /> Đọc sai
                        </span>
                      </p>
                      {msg.pronunciation.mispronouncedWords.map((mw, idx) => {
                        const isErr = mw.severity === 'error';
                        return (
                          <div
                            key={idx}
                            className={`flex items-start justify-between gap-2 bg-white/90 rounded-xl p-2 border ${
                              isErr ? 'border-rose-200' : 'border-amber-200'
                            }`}
                          >
                            <div>
                              <span
                                className={`inline-block w-2 h-2 rounded-full mr-1.5 align-middle ${
                                  isErr ? 'bg-rose-500' : 'bg-amber-400'
                                }`}
                              />
                              <span
                                className={`font-extrabold ${
                                  isErr ? 'text-rose-700' : 'text-amber-800'
                                }`}
                              >
                                {mw.word}
                              </span>{' '}
                              <span className="text-sky-600 font-mono text-[11px]">{mw.ipa}</span>
                              <p className="text-[11px] text-slate-600 mt-0.5">{mw.tipVi}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => tts.speak(mw.word, `mw-${msg.id}-${idx}`, 0.85)}
                              className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 cursor-pointer hover:bg-sky-100"
                              title="Nghe phát âm chuẩn"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Natural Expression Coaching Box beneath AI message */}
              {isAI && msg.naturalRewrite && (
                <div
                  className={`w-[92%] rounded-2xl border-2 p-3 text-xs space-y-1.5 ${
                    msg.isAlreadyNatural
                      ? 'bg-emerald-50/80 border-emerald-200'
                      : 'bg-amber-50/90 border-amber-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 font-extrabold ${
                        msg.isAlreadyNatural ? 'text-emerald-700' : 'text-amber-800'
                      }`}
                    >
                      {msg.isAlreadyNatural ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Diễn đạt rất tự nhiên!
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" /> Gợi ý diễn đạt tự nhiên hơn:
                        </>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => tts.speak(msg.naturalRewrite!, `rw-${msg.id}`, 0.9)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-slate-900 bg-white px-2 py-0.5 rounded-lg border border-slate-200 cursor-pointer"
                    >
                      <Volume2 className="w-3 h-3" /> Nghe mẫu
                    </button>
                  </div>
                  <p className="font-bold text-slate-800 text-[13px] leading-relaxed">
                    "
                    {renderInteractiveRewrite(msg.naturalRewrite, msg.suggestedWords, (phrase) =>
                      onQuickLookup?.(phrase, msg.naturalRewrite),
                    )}
                    "
                  </p>
                  {msg.suggestedWords && msg.suggestedWords.length > 0 && (
                    <p className="text-[10.5px] font-bold text-sky-600">
                      💡 Chạm chữ gạch chân xanh để xem nghĩa & lưu nhanh vào Kho từ!
                    </p>
                  )}
                  {msg.explanationVi && (
                    <p className="text-slate-600 font-medium leading-relaxed">{msg.explanationVi}</p>
                  )}
                </div>
              )}

              {/* Sassy Cat Chef Quick Roast (~15 tokens!) */}
              {isAI && msg.catRoastVi && (
                <div className="w-[92%] rounded-2xl bg-[#FFF6E2] border-2 border-[#E3C794] px-3 py-2 flex items-center gap-2.5 text-xs">
                  <CatMiniAvatar
                    breed={catBreed}
                    hat={catHat}
                    mood={
                      settings.catSassLevel === 'gentle'
                        ? 'happy'
                        : settings.catSassLevel === 'savage'
                          ? 'scream'
                          : 'sideeye'
                    }
                    size="sm"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] font-black text-[#8A5A2B] uppercase tracking-wide">
                      🐾 {settings.catName || DEFAULT_CAT_NAME}{' '}
                      {settings.catSassLevel === 'gentle'
                        ? 'nhắn nhủ:'
                        : settings.catSassLevel === 'savage'
                          ? 'nhận xét:'
                          : 'cà khịa:'}
                    </span>
                    <p className="font-bold text-[#4A3425] leading-snug mt-0.5">
                      “{msg.catRoastVi}”
                    </p>
                  </div>
                </div>
              )}

              {/* One-tap Save Vocabulary Chips */}
              {isAI && msg.suggestedWords && msg.suggestedWords.length > 0 && (
                <div className="flex flex-wrap gap-1.5 max-w-[92%]">
                  {msg.suggestedWords.map((word) => (
                    <SaveWordButton
                      key={word}
                      word={word}
                      source="speaking"
                      contextSentence={msg.naturalRewrite || msg.text}
                      isSaved={hasWord(word)}
                      onSave={onSaveWord}
                      onError={(errMsg) => setError(errMsg)}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 bg-white border-2 border-slate-200 px-4 py-3 rounded-2xl w-fit">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
            <span>Gemini đang lắng nghe và phân tích...</span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick Reply Hints — ALWAYS visible (including while recording or speaking!) */}
      {latestHints.length > 0 && !loading && (
        <div
          className={`shrink-0 transition-all ${
            recorder.isRecording || stt.isListening
              ? 'mb-2 p-2.5 rounded-2xl bg-sky-50 border-2 border-sky-200 space-y-1.5'
              : 'py-1.5 space-y-1'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold text-sky-700 uppercase tracking-wide">
              {recorder.isRecording || stt.isListening
                ? '📖 Câu gợi ý (nhìn để đọc theo):'
                : '💡 Gợi ý trả lời (chạm để điền hoặc nghe mẫu):'}
            </span>
          </div>

          <div
            className={
              recorder.isRecording || stt.isListening
                ? 'flex flex-col gap-1.5'
                : 'flex items-center gap-1.5 overflow-x-auto pb-0.5'
            }
          >
            {latestHints.map((hint, idx) => (
              <div
                key={idx}
                className={`inline-flex items-center gap-1 bg-white border border-sky-200 rounded-xl px-2.5 py-1.5 ${
                  recorder.isRecording || stt.isListening ? 'w-full justify-between' : 'shrink-0'
                }`}
              >
                <button
                  type="button"
                  disabled={recorder.isRecording}
                  onClick={() => setTextInput(hint)}
                  className={`text-xs font-bold text-sky-900 text-left cursor-pointer disabled:cursor-default ${
                    recorder.isRecording || stt.isListening ? 'leading-snug' : 'whitespace-nowrap'
                  }`}
                >
                  "{hint}"
                </button>
                {!recorder.isRecording && !stt.isListening && (
                  <button
                    type="button"
                    onClick={() => tts.speak(hint, `hint-${idx}`, 0.9)}
                    className="w-6 h-6 rounded-lg bg-sky-50 text-sky-600 hover:bg-sky-100 flex items-center justify-center shrink-0 cursor-pointer"
                    title="Nghe đọc mẫu câu gợi ý"
                  >
                    <Volume2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Live Speech-to-Text continuous status banner */}
      {stt.isListening && (
        <div className="mb-2 px-3.5 py-2 rounded-2xl bg-sky-50 border-2 border-sky-300 text-xs font-bold text-sky-800 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-ping shrink-0" />
            <span className="truncate">
              Đang nghe liên tục ({speechLang === 'en-US' ? 'Mỹ' : 'Anh'}) · Cứ nghĩ từ thoải mái rồi bấm Dừng & Gửi
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const nextLang: SpeechLang = speechLang === 'en-US' ? 'en-GB' : 'en-US';
                setSpeechLang(nextLang);
                stt.stopListening();
                window.setTimeout(() => {
                  stt.startListening((live) => setTextInput(live), nextLang);
                }, 120);
              }}
              className="px-2 py-0.5 rounded-lg bg-white border border-sky-200 text-[10px] font-extrabold text-sky-700 cursor-pointer"
              title="Đổi giọng nhận diện Mỹ / Anh"
            >
              {speechLang === 'en-US' ? '🇺🇸 US' : '🇬🇧 UK'}
            </button>
            <button
              type="button"
              onClick={stt.stopListening}
              className="text-sky-700 underline font-extrabold cursor-pointer"
            >
              Dừng
            </button>
          </div>
        </div>
      )}

      {/* Input & Voice Action Dock */}
      <div className="pt-2 border-t-2 border-slate-100 space-y-2 shrink-0 bg-slate-50">
        {recorder.isRecording ? (
          <div className="flex items-center gap-2.5 bg-rose-50 border-2 border-rose-300 p-2.5 rounded-2xl">
            {/* Live Mic Volume Bars */}
            <div className="flex items-end gap-0.5 h-7 px-1 shrink-0" aria-label="Mức âm lượng micro">
              {VOLUME_BARS.map((weight, i) => {
                const barHeight = Math.max(20, Math.min(100, Math.round(recorder.audioLevel * weight + 15)));
                return (
                  <span
                    key={i}
                    className="w-1 rounded-full bg-rose-500 transition-all duration-75"
                    style={{ height: `${barHeight}%` }}
                  />
                );
              })}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs font-extrabold text-rose-700">
                Đang ghi âm · 0:{String(recorder.durationSec).padStart(2, '0')}
              </p>
              <p className="text-[11px] font-bold text-rose-500 truncate">
                {recorder.durationSec >= 2 && recorder.audioLevel < 6
                  ? 'Âm thanh hơi nhỏ — nói gần mic hơn chút nhé!'
                  : 'Nói rõ chữ cuối · Bấm Gửi AI khi xong'}
              </p>
            </div>
            <button
              type="button"
              onClick={recorder.cancelRecording}
              className="px-2.5 py-2 rounded-xl bg-white border border-rose-200 text-rose-600 text-xs font-extrabold cursor-pointer"
            >
              Hủy
            </button>
            <Button3D variant="emerald" size="sm" onClick={() => void handleToggleAudioRecording()}>
              <Square className="w-3.5 h-3.5 fill-white" />
              Gửi AI
            </Button3D>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Button3D
              variant="emerald"
              size="md"
              disabled={loading || stt.isListening}
              onClick={() => void handleToggleAudioRecording()}
              className="text-xs sm:text-sm"
            >
              <AudioLines className="w-4 h-4 shrink-0" />
              <span>Ghi âm chấm phát âm</span>
            </Button3D>

            <Button3D
              variant={stt.isListening ? 'rose' : 'sky'}
              size="md"
              disabled={loading}
              onClick={handleToggleQuickSTT}
              className="text-xs sm:text-sm"
            >
              <Mic className="w-4 h-4 shrink-0" />
              <span>{stt.isListening ? 'Dừng nói (STT)' : 'Nói nhanh (STT)'}</span>
            </Button3D>
          </div>
        )}

        {/* Text Fallback & STT Review/Edit Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSendText();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            disabled={loading || recorder.isRecording}
            placeholder={
              stt.isListening
                ? 'Chữ đang hiện ra đây — bạn sửa lại rồi bấm Gửi...'
                : 'Gõ hoặc sửa câu trả lời tiếng Anh rồi bấm Gửi...'
            }
            className="flex-1 min-w-0 px-4 py-2.5 rounded-2xl border-2 border-slate-200 bg-white focus:border-emerald-500 focus:outline-none text-sm font-semibold"
          />
          <button
            type="submit"
            disabled={!textInput.trim() || loading || recorder.isRecording}
            className="w-11 h-11 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-white border-b-4 border-emerald-600 flex items-center justify-center shrink-0 active:translate-y-0.5 cursor-pointer"
            aria-label="Gửi tin nhắn"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
