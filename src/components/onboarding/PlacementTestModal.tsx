import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Loader2,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { getLevelMeta } from '../../constants/learning';
import { evaluatePlacementTest, generatePlacementTest } from '../../services/gemini';
import type { CEFRLevel, PlacementQuestion, PlacementResult } from '../../types';
import { Button3D } from '../common/Button3D';

interface PlacementTestModalProps {
  isOpen: boolean;
  apiKey: string;
  model: string;
  currentLevel: CEFRLevel;
  onClose: () => void;
  onApplyLevel: (level: CEFRLevel) => void;
  onCompleteXP?: () => void;
}

export const PlacementTestModal: React.FC<PlacementTestModalProps> = ({
  isOpen,
  apiKey,
  model,
  currentLevel,
  onClose,
  onApplyLevel,
  onCompleteXP,
}) => {
  const [stage, setStage] = useState<'intro' | 'loading' | 'quiz' | 'grading' | 'result'>('intro');
  const [questions, setQuestions] = useState<PlacementQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selectedNow, setSelectedNow] = useState<number | null>(null);
  const [checkedNow, setCheckedNow] = useState(false);
  const [result, setResult] = useState<PlacementResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const startTest = async () => {
    setError(null);
    setStage('loading');
    try {
      const generated = await generatePlacementTest(apiKey, model);
      setQuestions(generated);
      setCurrentIndex(0);
      setAnswers([]);
      setSelectedNow(null);
      setCheckedNow(false);
      setResult(null);
      setStage('quiz');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tạo bài kiểm tra lúc này.');
      setStage('intro');
    }
  };

  const handleCheckOrNext = async () => {
    if (selectedNow === null) return;

    if (!checkedNow) {
      setCheckedNow(true);
      return;
    }

    const updatedAnswers = [...answers, selectedNow];
    setAnswers(updatedAnswers);

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedNow(null);
      setCheckedNow(false);
    } else {
      setStage('grading');
      setError(null);
      try {
        const evalRes = await evaluatePlacementTest(apiKey, model, questions, updatedAnswers);
        setResult(evalRes);
        setStage('result');
        onCompleteXP?.();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Không thể chấm bài test.');
        setStage('intro');
      }
    }
  };

  const handleClose = () => {
    setStage('intro');
    setError(null);
    onClose();
  };

  const currentQ = questions[currentIndex];
  const progressPct = questions.length
    ? Math.round(((currentIndex + (checkedNow ? 1 : 0)) / questions.length) * 100)
    : 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl border-2 border-slate-200 max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b-2 border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-800 text-base leading-tight">
                Kiểm tra trình độ nhanh (5 câu)
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Gemini AI tự thiết kế & đánh giá chuẩn CEFR
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {stage === 'intro' && (
            <div className="space-y-5 text-center py-3">
              <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-emerald-400 to-sky-500 flex items-center justify-center text-4xl shadow-md">
                🎯
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xl font-extrabold text-slate-800">
                  Tìm đúng trình độ A1 – C2 của bạn
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Chỉ mất <strong>1–2 phút</strong> với 5 câu hỏi tăng dần độ khó. Sau đó toàn bộ bài luyện nói, luyện viết và từ vựng sẽ tự động điều chỉnh sát với trình độ của bạn!
                </p>
              </div>
              <div className="bg-slate-50 rounded-2xl p-3.5 border-2 border-slate-100 text-left text-xs text-slate-600 space-y-1">
                <p className="font-bold text-slate-700">
                  Trình độ hiện tại:{' '}
                  <span className="text-emerald-600">
                    {currentLevel} — {getLevelMeta(currentLevel).nameVi}
                  </span>
                </p>
                <p>Hoàn thành bài kiểm tra để nhận thưởng +20 XP ⚡</p>
              </div>
              <Button3D variant="emerald" size="lg" fullWidth onClick={startTest}>
                <Sparkles className="w-5 h-5" />
                Bắt đầu 5 câu kiểm tra AI
              </Button3D>
            </div>
          )}

          {(stage === 'loading' || stage === 'grading') && (
            <div className="py-14 flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
              <p className="font-extrabold text-slate-700 text-base">
                {stage === 'loading'
                  ? 'Gemini đang soạn 5 câu hỏi thích ứng...'
                  : 'Gemini đang phân tích kết quả & xếp hạng CEFR...'}
              </p>
              <p className="text-xs text-slate-500">Chờ một chút nhé!</p>
            </div>
          )}

          {stage === 'quiz' && currentQ && (
            <div className="space-y-4">
              {/* Progress Bar */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-3.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(progressPct, 10)}%` }}
                  />
                </div>
                <span className="text-xs font-extrabold text-slate-500">
                  {currentIndex + 1}/{questions.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-lg bg-sky-100 text-sky-700 text-xs font-extrabold">
                  Mức {currentQ.levelTag}
                </span>
                <span className="text-xs text-slate-400 font-semibold">Chọn đáp án đúng nhất</span>
              </div>

              <p className="text-base font-extrabold text-slate-800 leading-relaxed">
                {currentQ.question}
              </p>

              <div className="space-y-2.5">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = selectedNow === idx;
                  const isCorrect = idx === currentQ.correctIndex;
                  let style =
                    'bg-white border-slate-200 text-slate-700 hover:border-sky-300 hover:bg-sky-50/40';

                  if (checkedNow) {
                    if (isCorrect) {
                      style = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                    } else if (isSelected && !isCorrect) {
                      style = 'bg-rose-50 border-rose-400 text-rose-800';
                    } else {
                      style = 'bg-slate-50 border-slate-200 text-slate-400';
                    }
                  } else if (isSelected) {
                    style = 'bg-sky-50 border-sky-500 text-sky-900 ring-2 ring-sky-200';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={checkedNow}
                      onClick={() => setSelectedNow(idx)}
                      className={`w-full text-left p-3.5 rounded-2xl border-2 border-b-4 font-bold text-sm transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 text-xs font-extrabold flex items-center justify-center shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </span>
                      {checkedNow && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      )}
                      {checkedNow && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {checkedNow && (
                <div
                  className={`p-3.5 rounded-2xl border-2 text-xs font-semibold leading-relaxed ${
                    selectedNow === currentQ.correctIndex
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <p className="font-extrabold mb-0.5">
                    {selectedNow === currentQ.correctIndex ? 'Chính xác! 🎉' : 'Giải thích nhanh:'}
                  </p>
                  <p>{currentQ.explanationVi}</p>
                </div>
              )}

              <Button3D
                variant={checkedNow ? 'emerald' : 'sky'}
                size="lg"
                fullWidth
                disabled={selectedNow === null}
                onClick={handleCheckOrNext}
              >
                {checkedNow
                  ? currentIndex + 1 === questions.length
                    ? 'Xem kết quả xếp hạng'
                    : 'Câu tiếp theo'
                  : 'Kiểm tra đáp án'}
                <ArrowRight className="w-4 h-4" />
              </Button3D>
            </div>
          )}

          {stage === 'result' && result && (
            <div className="space-y-4">
              <div className="rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-5 text-center space-y-2 shadow-md">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-extrabold">
                  <Award className="w-4 h-4" />
                  Kết quả: {result.score}/{result.total} câu đúng
                </div>
                <div className="text-5xl font-black tracking-tight">{result.recommendedLevel}</div>
                <p className="text-sm font-bold text-emerald-50">
                  {getLevelMeta(result.recommendedLevel).nameVi}
                </p>
              </div>

              <p className="text-sm text-slate-700 font-medium leading-relaxed bg-slate-50 p-3.5 rounded-2xl border-2 border-slate-100">
                {result.summaryVi}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-100">
                  <p className="text-xs font-extrabold text-emerald-700 mb-1.5">✨ Điểm mạnh</p>
                  <ul className="space-y-1 text-xs text-emerald-900 font-medium list-disc pl-4">
                    {result.strengthsVi.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-3.5 rounded-2xl bg-sky-50 border-2 border-sky-100">
                  <p className="text-xs font-extrabold text-sky-700 mb-1.5">🎯 Gợi ý tập trung</p>
                  <ul className="space-y-1 text-xs text-sky-900 font-medium list-disc pl-4">
                    {result.focusAreasVi.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <Button3D
                variant="emerald"
                size="lg"
                fullWidth
                onClick={() => {
                  onApplyLevel(result.recommendedLevel);
                  handleClose();
                }}
              >
                Áp dụng trình độ {result.recommendedLevel} ngay
              </Button3D>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
