import { useCallback, useEffect, useState } from 'react';

function pickEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const preferredNames = [
    'Samantha',
    'Google US English',
    'Karen',
    'Daniel',
    'Moira',
    'Tessa',
    'Aaron',
  ];
  for (const name of preferredNames) {
    const match = voices.find((v) => v.name.includes(name) && v.lang.startsWith('en'));
    if (match) return match;
  }
  return (
    voices.find((v) => v.lang === 'en-US') ??
    voices.find((v) => v.lang.startsWith('en-')) ??
    voices[0]
  );
}

export function useTextToSpeech(defaultRate = 1) {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  const speak = useCallback(
    (text: string, id = 'default', rateOverride?: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
        return;
      }

      if (speakingId === id) {
        stop();
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = rateOverride ?? defaultRate;
      const chosen = pickEnglishVoice(voices.length ? voices : window.speechSynthesis.getVoices());
      if (chosen) {
        utterance.voice = chosen;
      }

      utterance.onstart = () => setSpeakingId(id);
      utterance.onend = () => setSpeakingId((cur) => (cur === id ? null : cur));
      utterance.onerror = () => setSpeakingId((cur) => (cur === id ? null : cur));

      window.speechSynthesis.speak(utterance);
    },
    [defaultRate, speakingId, stop, voices],
  );

  return {
    speakingId,
    speak,
    stop,
    isSupported: typeof window !== 'undefined' && 'speechSynthesis' in window,
  };
}
