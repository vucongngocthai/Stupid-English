import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AVAILABLE_MODELS, CEFR_LEVELS, type ModelOption } from '../../constants/learning';
import { testApiConnection } from '../../services/gemini';
import type { CEFRLevel, UserSettings } from '../../types';
import { Button3D } from '../common/Button3D';

interface OnboardingModalProps {
  isOpen: boolean;
  settings: UserSettings;
  onComplete: (patch: Partial<UserSettings>) => void;
  onStartPlacementTest: (apiKey: string, model: string) => void;
  onSkipPreview: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  settings,
  onComplete,
  onStartPlacementTest,
  onSkipPreview,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model || 'gemini-3.8-flash');
  const [discoveredModels, setDiscoveredModels] = useState<ModelOption[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<CEFRLevel>(settings.level);
  const [showKey, setShowKey] = useState(false);

  const [testing, setTesting] = useState(false);
  const [testStatus, setTestStatus] = useState<{
    ok: boolean;
    message: string;
    fallbackModel?: string;
  } | null>(null);

  const modelChoices = useMemo(() => {
    const map = new Map<string, ModelOption>();
    for (const m of discoveredModels) map.set(m.id, m);
    for (const m of AVAILABLE_MODELS) {
      if (!map.has(m.id)) map.set(m.id, m);
    }
    if (model && !map.has(model)) {
      map.set(model, { id: model, label: model, description: 'Model hiện tại' });
    }
    return Array.from(map.values());
  }, [discoveredModels, model]);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    if (!apiKey.trim()) {
      setTestStatus({ ok: false, message: 'Vui lòng dán Gemini API Key trước khi kiểm tra.' });
      return;
    }
    setTesting(true);
    setTestStatus(null);
    const res = await testApiConnection(apiKey.trim(), model);
    setTesting(false);
    setTestStatus(res);
    if (res.discoveredModels?.length) {
      setDiscoveredModels(res.discoveredModels);
    }
    if (res.ok && res.fallbackModel) {
      setModel(res.fallbackModel);
    }
  };

  const handleSaveKeyNext = async () => {
    if (!apiKey.trim()) {
      setTestStatus({ ok: false, message: 'Vui lòng nhập API Key để tiếp tục.' });
      return;
    }
    if (!testStatus?.ok) {
      setTesting(true);
      const res = await testApiConnection(apiKey.trim(), model);
      setTesting(false);
      setTestStatus(res);
      if (res.discoveredModels?.length) {
        setDiscoveredModels(res.discoveredModels);
      }
      if (res.ok && res.fallbackModel) {
        setModel(res.fallbackModel);
      }
      if (!res.ok) return;
    }
    setStep(2);
  };

  const handleFinishManualLevel = () => {
    onComplete({
      apiKey: apiKey.trim(),
      model,
      level: selectedLevel,
      onboardingDone: true,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl border-2 border-slate-200 max-h-[94dvh] flex flex-col overflow-hidden shadow-2xl">
        {/* Hero Header with Derpy Mascot */}
        <div className="bg-gradient-to-br from-green-500 via-emerald-500 to-teal-600 px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5 fill-amber-300 text-amber-200" />
              Bước {step}/2 · v1.2
            </div>
            <span className="text-xs font-extrabold text-emerald-100 bg-black/15 px-2.5 py-0.5 rounded-full">
              crafted by vucongngocthai
            </span>
          </div>

          <div className="flex items-center gap-3 mt-3">
            <div className="w-14 h-14 rounded-2xl bg-white p-1 shadow-md shrink-0 flex items-center justify-center">
              <img src="/favicon.svg" alt="Derpy Mascot" className="w-full h-full object-cover" />
            </div>
            <div>
              <h2 className="text-2xl font-black leading-tight flex items-center gap-1.5">
                Stupid English 🤪
              </h2>
              <p className="text-xs text-emerald-50 font-medium">
                {step === 1
                  ? 'Học tiếng Anh không quạu · Kết nối Gemini AI miễn phí'
                  : 'Chọn trình độ thích ứng A1 – C2 của bạn'}
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {step === 1 ? (
            <>
              {/* 3-step guide */}
              <div className="rounded-2xl bg-sky-50 border-2 border-sky-100 p-4 space-y-2.5">
                <p className="text-xs font-extrabold text-sky-800 uppercase tracking-wider">
                  Hướng dẫn lấy Key miễn phí (30 giây)
                </p>
                <ol className="space-y-2 text-xs text-slate-700 font-semibold">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-sky-500 text-white text-[11px] font-black flex items-center justify-center shrink-0">
                      1
                    </span>
                    <span>
                      Mở{' '}
                      <a
                        href="https://aistudio.google.com/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sky-600 underline font-extrabold inline-flex items-center gap-0.5"
                      >
                        Google AI Studio <ExternalLink className="w-3 h-3" />
                      </a>{' '}
                      và đăng nhập bằng tài khoản Google.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-sky-500 text-white text-[11px] font-black flex items-center justify-center shrink-0">
                      2
                    </span>
                    <span>
                      Bấm nút <strong>"Create API key"</strong> (tạo miễn phí, không cần thẻ tín dụng).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-sky-500 text-white text-[11px] font-black flex items-center justify-center shrink-0">
                      3
                    </span>
                    <span>
                      Sao chép key (bắt đầu bằng{' '}
                      <code className="px-1 py-0.5 rounded bg-sky-100 text-sky-900 font-mono text-[11px]">
                        AIza...
                      </code>
                      ) và dán vào ô bên dưới. Hệ thống sẽ tự tìm model đang mở cho key của bạn!
                    </span>
                  </li>
                </ol>
              </div>

              {/* API Key Input */}
              <div className="space-y-2">
                <label className="block text-xs font-extrabold text-slate-700">
                  Gemini API Key của bạn
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => {
                      setApiKey(e.target.value);
                      setTestStatus(null);
                    }}
                    placeholder="Dán API Key (AIzaSy...)"
                    className="w-full pl-10 pr-11 py-3 rounded-2xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none text-sm font-semibold bg-slate-50 focus:bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                    aria-label="Hiện/ẩn key"
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Model picker */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-extrabold text-slate-700">
                    Model AI mặc định
                  </label>
                  {discoveredModels.length > 0 && (
                    <span className="text-[11px] font-extrabold text-emerald-600">
                      Đã tìm thấy {discoveredModels.length} model khả dụng
                    </span>
                  )}
                </div>
                <select
                  value={model}
                  onChange={(e) => {
                    setModel(e.target.value);
                    setTestStatus(null);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-2xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none text-sm font-bold bg-white text-slate-700"
                >
                  {modelChoices.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Connection status */}
              {testStatus && (
                <div
                  className={`p-3.5 rounded-2xl border-2 text-xs font-bold flex items-start gap-2 ${
                    testStatus.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  {testStatus.ok ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  )}
                  <span>{testStatus.message}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <Button3D
                  variant="sky"
                  size="md"
                  onClick={handleTestConnection}
                  disabled={testing || !apiKey.trim()}
                >
                  {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                  Kiểm tra kết nối
                </Button3D>

                <Button3D
                  variant="emerald"
                  size="md"
                  onClick={handleSaveKeyNext}
                  disabled={testing || !apiKey.trim()}
                >
                  Tiếp tục
                </Button3D>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Key lưu cục bộ trên máy bạn
                </span>
                <button
                  type="button"
                  onClick={onSkipPreview}
                  className="text-slate-500 hover:text-slate-700 font-bold underline cursor-pointer"
                >
                  Xem thử giao diện trước
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Quick 5-question AI Placement Test Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-50 to-emerald-50 border-2 border-sky-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-sky-700 uppercase tracking-wide">
                    Khuyên dùng · 1 phút
                  </span>
                  <span className="text-xs font-extrabold text-amber-600">+20 XP ⚡</span>
                </div>
                <p className="text-sm font-extrabold text-slate-800">
                  Không chắc trình độ của mình ở đâu?
                </p>
                <p className="text-xs text-slate-600">
                  Làm nhanh bài test 5 câu do Gemini tự tạo để AI định chuẩn trình độ A1–C2 cho bạn!
                </p>
                <Button3D
                  variant="sky"
                  size="md"
                  fullWidth
                  onClick={() => {
                    onComplete({ apiKey: apiKey.trim(), model, onboardingDone: true });
                    onStartPlacementTest(apiKey.trim(), model);
                  }}
                >
                  <Sparkles className="w-4 h-4" />
                  Làm bài test nhanh 5 câu với AI
                </Button3D>
              </div>

              <div className="relative flex items-center justify-center my-1">
                <div className="border-t border-slate-200 w-full" />
                <span className="bg-white px-3 text-[11px] font-bold text-slate-400 whitespace-nowrap">
                  Hoặc tự chọn trình độ
                </span>
                <div className="border-t border-slate-200 w-full" />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {CEFR_LEVELS.map((lvl) => {
                  const active = selectedLevel === lvl.code;
                  return (
                    <button
                      key={lvl.code}
                      type="button"
                      onClick={() => setSelectedLevel(lvl.code)}
                      className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-emerald-50 border-emerald-500 shadow-[0_3px_0_0_#10b981]'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-base font-black ${active ? 'text-emerald-700' : 'text-slate-800'}`}>
                          {lvl.code}
                        </span>
                        {active && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                      </div>
                      <p className="text-xs font-bold text-slate-700 mt-0.5">{lvl.nameVi}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{lvl.tagline}</p>
                    </button>
                  );
                })}
              </div>

              <Button3D variant="emerald" size="lg" fullWidth onClick={handleFinishManualLevel}>
                Bắt đầu học ở trình độ {selectedLevel} 🎉
              </Button3D>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
