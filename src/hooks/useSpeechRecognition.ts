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
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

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
    (onFinalResult?: (text: string) => void) => {
      setError(null);
      setTranscript('');

      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        setError(
          'Trình duyệt này chưa hỗ trợ nhận diện giọng nói nhanh (Web Speech API). Hãy dùng nút "Ghi âm AI" màu xanh lá để chấm phát âm nhé!',
        );
        return;
      }

      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }

      const recognition = new Ctor();
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = true;

      let finalBuffer = '';

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const chunk = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalBuffer += `${chunk} `;
          } else {
            interim += chunk;
          }
        }
        setTranscript((finalBuffer + interim).trim());
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        switch (event.error) {
          case 'not-allowed':
          case 'service-not-allowed':
            setError(
              'Trình duyệt chưa được cấp quyền Micro. Hãy nhấn vào biểu tượng khóa/micro trên thanh địa chỉ (hoặc Cài đặt iPhone > Safari > Micro) để cho phép nhé!',
            );
            break;
          case 'no-speech':
            setError('Chưa nghe thấy giọng nói. Hãy thử nhấn lại và nói rõ hơn vào micro nhé!');
            break;
          case 'audio-capture':
            setError('Không tìm thấy micro hoạt động trên thiết bị này.');
            break;
          case 'network':
            setError('Lỗi mạng khi nhận diện giọng nói. Hãy kiểm tra kết nối Wi-Fi/4G.');
            break;
          default:
            setError(`Không thể nhận diện giọng nói (${event.error}). Bạn có thể thử nút Ghi âm AI.`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        const resultText = finalBuffer.trim();
        if (resultText && onFinalResult) {
          onFinalResult(resultText);
        }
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
