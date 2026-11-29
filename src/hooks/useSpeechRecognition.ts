import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export type SpeechLang = 'en-US' | 'en-GB';

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const isSupported = getSpeechRecognitionCtor() !== null;

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(
    (onLiveUpdate?: (text: string) => void, lang: SpeechLang = 'en-US') => {
      setError(null);
      setTranscript('');

      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        setError(
          'Trình duyệt này chưa hỗ trợ nhận diện giọng nói nhanh (Web Speech API). Hãy dùng nút "Ghi âm chấm phát âm" màu xanh lá — chính xác hơn với giọng Việt!',
        );
        return;
      }

      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }

      const recognition = new Ctor();
      recognition.lang = lang;
      // Keep listening continuously so pauses while thinking do NOT cut off the user's sentence
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      let committedText = '';

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const chunk = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            committedText = `${committedText} ${chunk}`.trim();
          } else {
            interim += chunk;
          }
        }
        const combined = `${committedText} ${interim}`.trim();
        setTranscript(combined);
        if (combined && onLiveUpdate) {
          onLiveUpdate(combined);
        }
      };

      recognition.onerror = (event) => {
        if (event.error === 'aborted') return;
        setIsListening(false);
        switch (event.error) {
          case 'not-allowed':
          case 'service-not-allowed':
            setError(
              'Trình duyệt chưa được cấp quyền Micro. Hãy chạm biểu tượng ổ khóa trên thanh địa chỉ (hoặc Cài đặt điện thoại > Trình duyệt > Micro) để cho phép nhé!',
            );
            break;
          case 'no-speech':
            setError('Chưa nghe thấy giọng nói. Hãy thử nói to và rõ gần micro hơn nhé!');
            break;
          case 'audio-capture':
            setError('Không tìm thấy micro hoạt động trên thiết bị này.');
            break;
          case 'network':
            setError('Lỗi mạng khi nhận diện giọng nói. Hãy dùng nút "Ghi âm chấm phát âm" thay thế.');
            break;
          default:
            setError(`Không thể nhận diện giọng nói (${event.error}). Bạn nên dùng nút "Ghi âm chấm phát âm" để Gemini nghe chuẩn hơn!`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
        setIsListening(true);
      } catch {
        setIsListening(false);
        setError('Không thể khởi động nhận diện giọng nói. Hãy thử lại.');
      }
    },
    [],
  );

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    transcript,
    error,
    clearError: () => setError(null),
    startListening,
    stopListening,
  };
}
