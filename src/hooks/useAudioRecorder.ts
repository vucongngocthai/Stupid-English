import { useCallback, useEffect, useRef, useState } from 'react';

export interface RecordedAudioResult {
  base64: string;
  mimeType: string;
  durationSec: number;
}

function getBestAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return 'audio/webm';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/aac',
    'audio/ogg;codecs=opus',
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return '';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      const commaIndex = dataUrl.indexOf(',');
      resolve(commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl);
    };
    reader.onerror = () => reject(new Error('Không thể đọc dữ liệu ghi âm.'));
    reader.readAsDataURL(blob);
  });
}

export function useAudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [durationSec, setDurationSec] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const cleanupStream = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const startRecording = useCallback(async (): Promise<boolean> => {
    setError(null);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError(
        'Trình duyệt không hỗ trợ ghi âm hoặc trang đang không chạy qua HTTPS/localhost. Hãy kiểm tra lại kết nối bảo mật nhé!',
      );
      return false;
    }

    if (typeof MediaRecorder === 'undefined') {
      setError('Trình duyệt của bạn chưa hỗ trợ MediaRecorder để ghi âm.');
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      const preferredType = getBestAudioMimeType();
      const recorder = preferredType
        ? new MediaRecorder(stream, { mimeType: preferredType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorderRef.current = recorder;
      startTimeRef.current = Date.now();
      setDurationSec(0);
      setIsRecording(true);

      recorder.start(250);
      timerRef.current = window.setInterval(() => {
        setDurationSec(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 250);

      return true;
    } catch (err) {
      cleanupStream();
      setIsRecording(false);
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setError(
          'Bạn chưa cấp quyền Micro cho ứng dụng. Trên iPhone/Safari: chạm biểu tượng "aA" hoặc ổ khóa > Cài đặt trang web > Micro > Cho phép.',
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setError('Không tìm thấy thiết bị Micro nào đang kết nối.');
      } else if (name === 'NotReadableError') {
        setError('Micro đang được sử dụng bởi ứng dụng khác. Hãy đóng ứng dụng đó và thử lại.');
      } else {
        setError('Không thể bật Micro lúc này. Vui lòng kiểm tra quyền truy cập và thử lại.');
      }
      return false;
    }
  }, [cleanupStream]);

  const stopRecording = useCallback((): Promise<RecordedAudioResult | null> => {
    return new Promise((resolve) => {
      const recorder = mediaRecorderRef.current;
      if (!recorder || recorder.state === 'inactive') {
        cleanupStream();
        setIsRecording(false);
        resolve(null);
        return;
      }

      const elapsed = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      const mimeType = (recorder.mimeType || 'audio/webm').split(';')[0];

      recorder.onstop = async () => {
        cleanupStream();
        setIsRecording(false);
        try {
          const blob = new Blob(chunksRef.current, { type: mimeType });
          chunksRef.current = [];
          if (blob.size < 400) {
            setError('Đoạn ghi âm quá ngắn. Hãy giữ nói ít nhất 1–2 giây nhé!');
            resolve(null);
            return;
          }
          const base64 = await blobToBase64(blob);
          resolve({ base64, mimeType, durationSec: elapsed });
        } catch {
          setError('Không thể xử lý tệp ghi âm. Vui lòng thử lại.');
          resolve(null);
        }
      };

      try {
        recorder.stop();
      } catch {
        cleanupStream();
        setIsRecording(false);
        resolve(null);
      }
    });
  }, [cleanupStream]);

  const cancelRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = null;
      try {
        recorder.stop();
      } catch {
        // ignore
      }
    }
    chunksRef.current = [];
    cleanupStream();
    setIsRecording(false);
    setDurationSec(0);
  }, [cleanupStream]);

  useEffect(() => {
    return () => {
      cleanupStream();
    };
  }, [cleanupStream]);

  return {
    isRecording,
    durationSec,
    error,
    clearError: () => setError(null),
    startRecording,
    stopRecording,
    cancelRecording,
  };
}
