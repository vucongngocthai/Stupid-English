import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Heart,
  KeyRound,
  Loader2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { DEFAULT_CAT_NAME, SASS_LEVEL_META } from '../../constants/catCamp';
import { AVAILABLE_MODELS, CEFR_LEVELS, type ModelOption } from '../../constants/learning';
import { testApiConnection } from '../../services/gemini';
import type { CatSassLevel, CEFRLevel, FontSizeScale, UserSettings } from '../../types';
import { Button3D } from '../common/Button3D';

interface SettingsModalProps {
  isOpen: boolean;
  settings: UserSettings;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onOpenLevelPicker: () => void;
  onOpenWardrobe: () => void;
  onResetProgress: (keepApiKey: boolean) => void;
}

const DAILY_GOALS = [30, 50, 100, 150];
const TTS_RATES = [
  { value: 0.8, label: '0.8x Chậm' },
  { value: 1, label: '1.0x Chuẩn' },
  { value: 1.15, label: '1.15x Nhanh' },
];
const FONT_SIZE_OPTIONS: {
  id: FontSizeScale;
  labelVi: string;
  samplePx: string;
}[] = [
  { id: 'normal', labelVi: 'Vừa', samplePx: '14px' },
  { id: 'large', labelVi: 'To', samplePx: '17px' },
  { id: 'xlarge', labelVi: 'Rất to', samplePx: '20px' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onClose,
  onUpdateSettings,
  onOpenLevelPicker,
  onOpenWardrobe,
  onResetProgress,
}) => {
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model);
  const [catNameDraft, setCatNameDraft] = useState(settings.catName || DEFAULT_CAT_NAME);
  const [catNameSavedMsg, setCatNameSavedMsg] = useState(false);
  const [discoveredModels, setDiscoveredModels] = useState<ModelOption[]>([]);
  const [customModelMode, setCustomModelMode] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const modelChoices = React.useMemo(() => {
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

  useEffect(() => {
    if (isOpen) {
      setApiKey(settings.apiKey);
      setModel(settings.model);
      setCatNameDraft(settings.catName?.trim() ? settings.catName : DEFAULT_CAT_NAME);
      setCatNameSavedMsg(false);
      setCustomModelMode(false);
      setTestResult(null);
      setConfirmReset(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await testApiConnection(apiKey.trim(), model.trim() || 'gemini-3.8-flash');
    setTesting(false);
    setTestResult(res);
    if (res.discoveredModels?.length) {
      setDiscoveredModels(res.discoveredModels);
    }
    if (res.ok && res.fallbackModel) {
      setModel(res.fallbackModel);
    }
  };

  const handleSaveApi = () => {
    onUpdateSettings({
      apiKey: apiKey.trim(),
      model: model.trim() || 'gemini-3.8-flash',
      onboardingDone: true,
    });
    setTestResult({ ok: true, message: 'Đã lưu cấu hình Gemini API thành công!' });
  };

  const commitCatName = (showFeedback = false) => {
    const cleaned = catNameDraft.trim().slice(0, 20) || DEFAULT_CAT_NAME;
    setCatNameDraft(cleaned);
    onUpdateSettings({ catName: cleaned });
    if (showFeedback) {
      setCatNameSavedMsg(true);
      window.setTimeout(() => setCatNameSavedMsg(false), 1800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#322217]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg bg-[#FFFDF7] rounded-t-3xl sm:rounded-3xl border-2 border-[#C8AC82] max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 bg-[#F6E9CE] border-b-2 border-[#DEC69E] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl overflow-hidden shadow-xs shrink-0 border-2 border-[#759B59]">
              <img src="/art/app-icon-v3.webp" alt="Mascot" className="w-full h-full object-cover" />
            </div>
            <div>
              <h2 className="text-base font-black text-[#4A3425] leading-tight">
                Cài đặt & Tác giả
              </h2>
              <p className="text-xs text-[#7E6351] font-semibold">Stupid English by vucongngocthai</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              commitCatName(false);
              onClose();
            }}
            className="w-9 h-9 rounded-xl bg-[#FFFDF7] hover:bg-[#EFE0C2] border border-[#D9BD91] text-[#6E5340] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto flex-1 space-y-6">
          {/* Author Credit Badge */}
          <section className="p-3.5 rounded-2xl bg-gradient-to-r from-[#EEF6E4] via-[#FBF5E4] to-[#FDF1D6] border-2 border-[#C8DFB0] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">🍲</span>
              <div>
                <p className="text-xs font-black text-[#4A3425]">
                  Stupid English — Học Tiếng Anh Không Quạu
                </p>
                <p className="text-[11px] font-extrabold text-[#568139] flex items-center gap-1">
                  Được phát triển bởi <Heart className="w-3 h-3 text-[#DE6974] fill-[#DE6974] inline" />{' '}
                  <span className="underline decoration-[#8EB86B]">vucongngocthai</span>
                </p>
              </div>
            </div>
            <span className="text-[10px] font-black bg-[#FFFDF7] px-2 py-1 rounded-xl text-[#4A3425] border border-[#D4B88E] shrink-0">
              v3.0 PWA
            </span>
          </section>

          {/* Cat Companion Quick Settings */}
          <section className="p-3.5 rounded-2xl bg-[#FBF4E4] border-2 border-[#E2CCA6] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#6E5340]">
                🐾 Bé Mèo Đồng Hành
              </h3>
              <button
                type="button"
                onClick={() => {
                  commitCatName(false);
                  onClose();
                  onOpenWardrobe();
                }}
                className="text-xs font-extrabold text-[#568139] hover:underline cursor-pointer"
              >
                Mở Tủ đồ & Đàn mèo →
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#5C4033]">Tên bé mèo của bạn</label>
                {catNameSavedMsg && (
                  <span className="text-[11px] font-extrabold text-[#568139]">✓ Đã lưu tên</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={20}
                  value={catNameDraft}
                  onChange={(e) => {
                    setCatNameDraft(e.target.value);
                    setCatNameSavedMsg(false);
                  }}
                  onBlur={() => {
                    if (catNameDraft.trim()) {
                      onUpdateSettings({ catName: catNameDraft.trim().slice(0, 20) });
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      commitCatName(true);
                    }
                  }}
                  placeholder="Nhập tên bé mèo mới..."
                  className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border-2 border-[#DEC9A6] focus:border-[#739E53] focus:outline-none text-sm font-extrabold bg-[#FFFDF7] text-[#4A3425]"
                />
                <Button3D
                  variant="emerald"
                  size="sm"
                  onClick={() => commitCatName(true)}
                  className="shrink-0"
                >
                  Lưu
                </Button3D>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#5C4033]">Mức độ cà khịa của mèo</label>
              <div className="grid grid-cols-3 gap-1.5">
                {SASS_LEVEL_META.map((item) => {
                  const active = (settings.catSassLevel ?? 'sassy') === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onUpdateSettings({ catSassLevel: item.id as CatSassLevel })}
                      className={`py-2 px-1.5 rounded-xl border-2 text-center transition-all cursor-pointer ${
                        active
                          ? 'bg-[#739E53] border-[#4F7434] text-white font-black'
                          : 'bg-[#FFFDF7] border-[#DEC9A6] text-[#5C4033] font-bold'
                      }`}
                    >
                      <div className="text-sm leading-none">{item.emoji}</div>
                      <div className="text-[10px] mt-1 truncate">{item.labelVi}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 bg-[#FFFDF7] px-3 py-2.5 rounded-xl border border-[#E4CFA9]">
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#4A3425]">
                  🐾 Mèo nhảy ra từ cục đa nhiệm
                </p>
                <p className="text-[11px] text-[#7E6351] font-medium">
                  Cà khịa ngay ở mép trên khi trả lời sai, combo đúng & luyện thẻ
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ catIslandEnabled: settings.catIslandEnabled === false })
                }
                aria-label="Bật tắt Mèo Dynamic Island"
                className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                  settings.catIslandEnabled !== false ? 'bg-[#739E53]' : 'bg-[#D5C3A5]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    settings.catIslandEnabled !== false ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </section>

          {/* Display Accessibility: Font Size & Bold High-Contrast Text */}
          <section className="p-3.5 rounded-2xl bg-[#F4F8EE] border-2 border-[#C8DFB0] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#3F6924]">
                👁️ Cỡ chữ & Độ đậm dễ đọc
              </h3>
              <span className="text-[10px] font-extrabold text-[#568139] bg-white px-2 py-0.5 rounded-full border border-[#C8DFB0]">
                Hỗ trợ mắt kém
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#4A3425]">Kích thước chữ toàn ứng dụng</label>
              <div className="grid grid-cols-3 gap-2">
                {FONT_SIZE_OPTIONS.map((opt) => {
                  const active = (settings.fontSize ?? 'normal') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({ fontSize: opt.id })}
                      className={`py-2 px-2 rounded-xl border-2 text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
                        active
                          ? 'bg-[#739E53] border-[#4F7434] text-white font-black'
                          : 'bg-white border-[#D3E3C2] text-[#4A3425] font-bold hover:border-[#9EC27D]'
                      }`}
                    >
                      <span
                        style={{ fontSize: opt.samplePx }}
                        className="leading-none font-black"
                      >
                        Aa
                      </span>
                      <span className="text-[11px] mt-1 leading-tight">{opt.labelVi}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 bg-white px-3 py-2.5 rounded-xl border border-[#D3E3C2]">
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#4A3425]">
                  In đậm chữ & tăng độ tương phản
                </p>
                <p className="text-[11px] text-[#6E5340] font-medium">
                  Chữ dày, đậm nét và rõ hơn hẳn cho người mỏi mắt hoặc mắt kém
                </p>
              </div>
              <button
                type="button"
                onClick={() => onUpdateSettings({ boldText: !settings.boldText })}
                aria-label="Bật tắt chế độ chữ in đậm"
                className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                  settings.boldText ? 'bg-[#739E53]' : 'bg-[#D5C3A5]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    settings.boldText ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Live Typography Preview */}
            <div className="p-3 rounded-xl bg-[#FFFDF7] border border-dashed border-[#B7D29B] space-y-0.5">
              <p className="text-[11px] font-bold text-[#6E5340]">Xem trước trực tiếp:</p>
              <p className="text-sm font-bold text-[#4A3425]">
                Practice makes perfect <span className="font-mono text-sky-700 text-xs">/ˈpræk.tɪs/</span>
              </p>
              <p className="text-xs text-[#6E5340]">
                Có công mài sắt, có ngày nên kim — dễ nhìn, rõ từng nét chữ.
              </p>
            </div>
          </section>

          {/* Section 1: API Key & Model */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                1. Kết nối Gemini API (BYOK)
              </h3>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-sky-600 hover:underline inline-flex items-center gap-1"
              >
                Lấy Key miễn phí <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  setTestResult(null);
                }}
                placeholder="Dán Gemini API Key của bạn vào đây..."
                className="w-full pl-10 pr-11 py-2.5 rounded-2xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none text-sm font-semibold bg-slate-50 focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-600">Chọn Model AI</label>
                <button
                  type="button"
                  onClick={() => setCustomModelMode((v) => !v)}
                  className="text-[11px] font-bold text-sky-600 hover:underline cursor-pointer"
                >
                  {customModelMode ? 'Chọn từ danh sách' : 'Nhập tên model tùy chỉnh'}
                </button>
              </div>

              {customModelMode ? (
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="vd: gemini-2.5-flash"
                  className="w-full px-3.5 py-2.5 rounded-2xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none text-sm font-bold"
                />
              ) : (
                <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto pr-0.5">
                  {modelChoices.map((m) => {
                    const selected = model === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setModel(m.id)}
                        className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                          selected
                            ? 'bg-emerald-50 border-emerald-500'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-slate-800">{m.label}</span>
                          {selected && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{m.description}</p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {testResult && (
              <div
                className={`p-3 rounded-2xl border-2 text-xs font-bold flex items-start gap-2 ${
                  testResult.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <Button3D variant="sky" size="sm" onClick={handleTest} disabled={testing || !apiKey.trim()}>
                {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                Kiểm tra kết nối
              </Button3D>
              <Button3D variant="emerald" size="sm" onClick={handleSaveApi}>
                Lưu Key & Model
              </Button3D>
            </div>
          </section>

          {/* Section 2: CEFR Level */}
          <section className="space-y-3 pt-4 border-t-2 border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                2. Trình độ thích ứng (CEFR)
              </h3>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLevelPicker();
                }}
                className="text-xs font-extrabold text-sky-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" /> Xem câu ví dụ mẫu
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {CEFR_LEVELS.map((lvl) => {
                const active = settings.level === lvl.code;
                return (
                  <button
                    key={lvl.code}
                    type="button"
                    onClick={() => onUpdateSettings({ level: lvl.code as CEFRLevel })}
                    className={`py-2.5 px-2 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-500 text-white border-emerald-600 border-b-4 font-black'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 font-bold'
                    }`}
                  >
                    <div className="text-sm">{lvl.code}</div>
                    <div className={`text-[10px] truncate ${active ? 'text-emerald-50' : 'text-slate-400'}`}>
                      {lvl.nameVi.split(' ')[0]}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 3: Daily Goal & Voice */}
          <section className="space-y-4 pt-4 border-t-2 border-slate-100">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              3. Mục tiêu & Giọng đọc (TTS)
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Mục tiêu XP mỗi ngày</label>
              <div className="grid grid-cols-4 gap-2">
                {DAILY_GOALS.map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => onUpdateSettings({ dailyGoalXP: goal })}
                    className={`py-2 rounded-xl border-2 text-xs font-extrabold cursor-pointer ${
                      settings.dailyGoalXP === goal
                        ? 'bg-amber-400 border-amber-500 text-amber-950'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {goal} XP
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl border-2 border-slate-100">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-sky-500" />
                <div>
                  <p className="text-xs font-extrabold text-slate-700">Tự động đọc câu trả lời AI</p>
                  <p className="text-[11px] text-slate-500">Phát giọng tiếng Anh ngay khi AI phản hồi</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onUpdateSettings({ autoPlayTTS: !settings.autoPlayTTS })}
                className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
                  settings.autoPlayTTS ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    settings.autoPlayTTS ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Tốc độ giọng đọc mặc định</label>
              <div className="grid grid-cols-3 gap-2">
                {TTS_RATES.map((rate) => (
                  <button
                    key={rate.value}
                    type="button"
                    onClick={() => onUpdateSettings({ ttsRate: rate.value })}
                    className={`py-2 rounded-xl border-2 text-xs font-extrabold cursor-pointer ${
                      settings.ttsRate === rate.value
                        ? 'bg-sky-500 border-sky-600 text-white'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {rate.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* PWA Install Tip for iPhone & Android */}
          <section className="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-200 space-y-2.5">
            <div className="flex items-center gap-2 text-emerald-900">
              <Smartphone className="w-5 h-5 text-emerald-600 shrink-0" />
              <p className="text-xs font-extrabold">Cài Stupid English thành App trên điện thoại (PWA)</p>
            </div>
            <div className="space-y-2 text-xs text-emerald-900/90 leading-relaxed">
              <div className="bg-white/80 rounded-xl p-2.5 border border-emerald-100">
                <p className="font-extrabold text-emerald-800">🍎 Trên iPhone / iPad (Safari):</p>
                <p className="mt-0.5">
                  Mở web bằng trình duyệt <strong>Safari</strong> → bấm biểu tượng <strong>Chia sẻ</strong> (ô vuông có mũi tên trỏ lên ở dưới) → chọn <strong>"Thêm vào Màn hình chính"</strong> → bấm <strong>Thêm</strong>.
                </p>
              </div>
              <div className="bg-white/80 rounded-xl p-2.5 border border-emerald-100">
                <p className="font-extrabold text-emerald-800">🤖 Trên Android (Chrome):</p>
                <p className="mt-0.5">
                  Mở web bằng trình duyệt <strong>Chrome</strong> → bấm dấu <strong>⋮</strong> ở góc trên bên phải → chọn <strong>"Cài đặt ứng dụng"</strong> hoặc <strong>"Thêm vào màn hình chính"</strong> → bấm <strong>Cài đặt</strong>.
                </p>
              </div>
            </div>
          </section>

          {/* Danger Zone */}
          <section className="pt-3 border-t-2 border-slate-100">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full py-2.5 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-50 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Đặt lại dữ liệu học tập cục bộ
              </button>
            ) : (
              <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-200 space-y-2.5">
                <p className="text-xs font-bold text-rose-800">
                  Bạn có chắc muốn xóa Streak, XP, lịch sử bài viết và đặt lại kho từ vựng về mặc định?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Button3D variant="outline" size="sm" onClick={() => setConfirmReset(false)}>
                    Hủy
                  </Button3D>
                  <Button3D
                    variant="rose"
                    size="sm"
                    onClick={() => {
                      onResetProgress(true);
                      setConfirmReset(false);
                    }}
                  >
                    Xác nhận xóa
                  </Button3D>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
