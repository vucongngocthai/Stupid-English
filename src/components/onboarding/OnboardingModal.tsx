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
import { DEFAULT_CAT_NAME } from '../../constants/catCamp';
import { AVAILABLE_MODELS, CEFR_LEVELS, type ModelOption } from '../../constants/learning';
import { testApiConnection } from '../../services/gemini';
import type { CEFRLevel, UserSettings } from '../../types';
import { Button3D } from '../common/Button3D';

interface OnboardingModalProps {
  isOpen: boolean;
  settings: UserSettings;
  onComplete: (patch: Partial<UserSettings>) => void;
  onSkipPreview: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  settings,
  onComplete,
  onSkipPreview,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model || 'gemini-3.8-flash');
  const [discoveredModels, setDiscoveredModels] = useState<ModelOption[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<CEFRLevel>(settings.level);
  const [catName, setCatName] = useState(settings.catName || DEFAULT_CAT_NAME);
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
      catName: catName.trim().slice(0, 20) || DEFAULT_CAT_NAME,
      onboardingDone: true,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#322217]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg bg-[#FFFDF7] rounded-t-3xl sm:rounded-3xl border-2 border-[#C8AC82] max-h-[94dvh] flex flex-col overflow-hidden shadow-2xl">
        {/* Hero Header with Goofy Chef Cat Mascot */}
        <div className="bg-gradient-to-br from-[#75A155] via-[#68934A] to-[#537B39] px-6 py-5 text-[#FFFDF7]">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 text-[11px] font-extrabold whitespace-nowrap">
              <Sparkles className="w-3.5 h-3.5 fill-[#FFE082] text-[#FFE082]" />
              Bước {step}/2 · v3.0
            </div>
            <span className="text-[11px] font-extrabold text-[#EBF6DF] bg-black/15 px-2.5 py-0.5 rounded-full whitespace-nowrap">
              by vucongngocthai
            </span>
          </div>

          <div className="flex items-center gap-3 mt-3">
            <div className="w-14 h-14 rounded-2xl bg-[#FFFDF7] p-0.5 border-2 border-[#E6D4B2] shadow-md shrink-0 flex items-center justify-center overflow-hidden">
              <img src="/art/app-icon-v3.webp" alt="Soup Cat Mascot" className="w-full h-full object-cover rounded-[13px]" />
            </div>
            <div>
              <h2 className="text-2xl font-black leading-tight flex items-center gap-1.5">
                Stupid English 🍲
              </h2>
              <p className="text-xs text-[#EEF7E5] font-medium">
                {step === 1
                  ? 'Cùng mèo ngáo nấu súp tiếng Anh · Kết nối Gemini AI miễn phí'
                  : 'Đặt tên bé mèo & chọn trình độ phù hợp với bạn'}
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
                      Sao chép mã API Key vừa tạo và dán vào ô bên dưới. Hệ thống sẽ tự tìm model đang mở cho key của bạn!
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
                    placeholder="Dán Gemini API Key của bạn vào đây..."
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
              <div className="p-3.5 rounded-2xl bg-[#FBF4E4] border-2 border-[#E2CCA6] space-y-1.5">
                <label className="block text-xs font-black text-[#4A3425]">
                  🐾 Đặt tên cho bé mèo Bếp Súp của bạn
                </label>
                <input
                  type="text"
                  maxLength={20}
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="VD: Mèo Ngáo, Hoàng Thượng, Béo..."
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#DEC9A6] focus:border-[#739E53] focus:outline-none text-sm font-extrabold bg-[#FFFDF7] text-[#4A3425]"
                />
              </div>

              <p className="text-xs text-[#5C4033] font-semibold leading-relaxed bg-[#EEF6E4] border-2 border-[#C8DFB0] p-3 rounded-2xl">
                💡 Đọc nhanh câu ví dụ ở mỗi mức để chọn đúng trình độ bạn thấy vừa sức (đổi lúc nào cũng được!).
              </p>

              <div className="space-y-2.5">
                {CEFR_LEVELS.map((lvl) => {
                  const active = selectedLevel === lvl.code;
                  return (
                    <button
                      key={lvl.code}
                      type="button"
                      onClick={() => setSelectedLevel(lvl.code)}
                      className={`w-full p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer space-y-1.5 ${
                        active
                          ? 'bg-emerald-50 border-emerald-500 shadow-[0_3px_0_0_#10b981]'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-lg border text-xs font-black ${lvl.badgeBg}`}>
                            {lvl.code}
                          </span>
                          <span className="text-sm font-extrabold text-slate-800">{lvl.nameVi}</span>
                        </div>
                        {active && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-600 font-medium">{lvl.canDoVi}</p>
                      <p className="text-[11px] italic text-slate-500 bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-100">
                        Ví dụ: "{lvl.sampleSentenceEn}"
                      </p>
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
