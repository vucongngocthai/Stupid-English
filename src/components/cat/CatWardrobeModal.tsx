import React, { useEffect, useState } from 'react';
import { Check, Lock, Sparkles, X } from 'lucide-react';
import {
  CAT_BREEDS,
  CAT_HATS,
  DEFAULT_CAT_NAME,
  SASS_LEVEL_META,
  getBreedMeta,
} from '../../constants/catCamp';
import type {
  CatBreedId,
  CatCampState,
  CatHatId,
  CatMood,
  CatSassLevel,
  UserSettings,
} from '../../types';
import { Button3D } from '../common/Button3D';
import { CatSprite, MEME_MOOD_META } from './CatSprite';

const PREVIEW_MOODS: CatMood[] = [
  'sideeye',
  'crying_thumb',
  'huh',
  'smug',
  'scream',
  'deadpan',
  'happy',
];

interface CatWardrobeModalProps {
  isOpen: boolean;
  settings: UserSettings;
  camp: CatCampState;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onSelectOrBuyHat: (hatId: CatHatId, price: number) => { ok: boolean; message?: string };
  onSelectOrBuyBreed: (breedId: CatBreedId, price: number) => { ok: boolean; message?: string };
}

type WardrobeTab = 'hats' | 'breeds' | 'personality';

const NAME_PRESETS = ['Mèo Ngáo', 'Hoàng Thượng', 'Mèo Béo', 'Quýt Ngáo', 'Cơm Cháy'];

export const CatWardrobeModal: React.FC<CatWardrobeModalProps> = ({
  isOpen,
  settings,
  camp,
  onClose,
  onUpdateSettings,
  onSelectOrBuyHat,
  onSelectOrBuyBreed,
}) => {
  const [tab, setTab] = useState<WardrobeTab>('hats');
  const [nameDraft, setNameDraft] = useState(settings.catName || DEFAULT_CAT_NAME);
  const [notice, setNotice] = useState<string | null>(null);
  const [previewBoing, setPreviewBoing] = useState(false);
  const [previewMoodIndex, setPreviewMoodIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setNameDraft(settings.catName || DEFAULT_CAT_NAME);
      setNotice(null);
      setPreviewMoodIndex(0);
    }
  }, [isOpen, settings.catName]);

  if (!isOpen) return null;

  const sassLevel: CatSassLevel = settings.catSassLevel || 'sassy';
  const previewMood: CatMood = PREVIEW_MOODS[previewMoodIndex % PREVIEW_MOODS.length];
  const currentBreedMeta = getBreedMeta(camp.equippedBreed);

  const triggerPreviewBoing = () => {
    setPreviewBoing(false);
    window.requestAnimationFrame(() => setPreviewBoing(true));
    window.setTimeout(() => setPreviewBoing(false), 500);
  };

  const handleSaveName = (val?: string) => {
    const cleaned = (val ?? nameDraft).trim().slice(0, 20) || DEFAULT_CAT_NAME;
    setNameDraft(cleaned);
    onUpdateSettings({ catName: cleaned });
    setNotice(`Đã đặt tên bé mèo thành "${cleaned}"!`);
    triggerPreviewBoing();
  };

  const handleHatClick = (hatId: CatHatId, price: number) => {
    const res = onSelectOrBuyHat(hatId, price);
    if (res.message) setNotice(res.message);
    if (res.ok) triggerPreviewBoing();
  };

  const handleBreedClick = (breedId: CatBreedId, price: number) => {
    const res = onSelectOrBuyBreed(breedId, price);
    if (res.message) setNotice(res.message);
    if (res.ok) triggerPreviewBoing();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#322217]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg bg-[#FFFDF7] rounded-t-3xl sm:rounded-3xl border-2 border-[#C8AC82] max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#F6E9CE] border-b-2 border-[#DEC69E] flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-black text-[#4A3425] leading-tight flex items-center gap-1.5">
              <span>🎩</span> Tủ đồ & Đàn mèo Bếp Súp
            </h2>
            <p className="text-[11px] font-bold text-[#7E6351]">
              Học tiếng Anh kiếm Cá khô 🐟 để đổi mũ & mở thêm mèo phụ bếp
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FFFDF7] border-2 border-[#D4B88E] text-xs font-black text-[#5C4033]">
              🐟 {camp.fish}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[#FFFDF7] hover:bg-[#EFE0C2] border border-[#D9BD91] text-[#6E5340] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 overflow-y-auto flex-1 space-y-4">
          {/* Live Cat Preview Stage + Name Editor */}
          <div className="relative rounded-3xl overflow-hidden border-2 border-[#A8C688] p-4 flex items-center gap-3.5 bg-[#E6F1D8]">
            <img
              src="/art/camp-day.webp"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
            />
            <button
              type="button"
              onClick={() => {
                setPreviewMoodIndex((i) => (i + 1) % PREVIEW_MOODS.length);
                triggerPreviewBoing();
              }}
              className="relative w-24 shrink-0 flex items-center justify-center cursor-pointer"
              title={`Bấm vào mèo để đổi biểu cảm meme (${MEME_MOOD_META[previewMood].labelVi})`}
            >
              <CatSprite
                breed={camp.equippedBreed}
                hat={camp.equippedHat}
                mood={previewMood}
                boinging={previewBoing}
                showMoodBadge
                showShadow
                className="w-24"
              />
            </button>

            <div className="relative flex-1 min-w-0 space-y-2">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={nameDraft}
                  maxLength={20}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveName();
                  }}
                  placeholder="Đặt tên bé mèo..."
                  className="w-full px-3 py-1.5 rounded-xl bg-[#FFFDF7] border-2 border-[#C8AC82] focus:border-[#739E53] focus:outline-none text-sm font-black text-[#4A3425]"
                />
                <Button3D variant="emerald" size="sm" onClick={() => handleSaveName()} className="shrink-0">
                  Lưu
                </Button3D>
              </div>
              <p className="text-[11px] font-bold text-[#4C6639] leading-snug">
                {currentBreedMeta.nameVi} · {currentBreedMeta.taglineVi}
              </p>
              <div className="flex flex-wrap gap-1">
                {NAME_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSaveName(preset)}
                    className="px-2 py-0.5 rounded-lg bg-[#FFFDF7]/85 hover:bg-[#FFFDF7] border border-[#B5CE98] text-[10px] font-extrabold text-[#4A3425] cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {notice && (
            <div className="px-3.5 py-2 rounded-2xl bg-[#FFF4D6] border-2 border-[#E6C57A] text-xs font-extrabold text-[#6E4917] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#D9822B] shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {/* Sub-Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#F3E7CE] border-2 border-[#DFC7A0]">
            {(
              [
                { id: 'hats', label: `🎩 Phụ kiện (${camp.unlockedHats.length}/${CAT_HATS.length})` },
                { id: 'breeds', label: `🐱 Đàn mèo (${camp.unlockedBreeds.length}/${CAT_BREEDS.length})` },
                { id: 'personality', label: '😼 Độ xéo sắc' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setNotice(null);
                }}
                className={`py-2 px-1 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#FFFDF7] text-[#4A3425] shadow-xs border border-[#D4B88E]'
                    : 'text-[#7E6351] hover:text-[#4A3425]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* TAB 1: HATS */}
          {tab === 'hats' && (
            <div className="grid grid-cols-3 gap-2.5">
              {CAT_HATS.map((hat) => {
                const unlocked = camp.unlockedHats.includes(hat.id);
                const equipped = camp.equippedHat === hat.id;
                const canAfford = camp.fish >= hat.priceFish;

                return (
                  <button
                    key={hat.id}
                    type="button"
                    onClick={() => handleHatClick(hat.id, hat.priceFish)}
                    className={`p-2.5 rounded-2xl border-2 text-center transition-all cursor-pointer flex flex-col items-center justify-between gap-1 ${
                      equipped
                        ? 'bg-[#EEF6E4] border-[#739E53] shadow-[0_3px_0_0_#658E47]'
                        : unlocked
                          ? 'bg-[#FFFDF7] border-[#DEC9A6] hover:border-[#C2A477]'
                          : 'bg-[#F8F0DF] border-[#E3D2B5] hover:border-[#C9AC80]'
                    }`}
                  >
                    <div className="w-14 h-16 flex items-center justify-center">
                      <CatSprite
                        breed={camp.equippedBreed}
                        hat={hat.id}
                        mood="sideeye"
                        className="w-14"
                      />
                    </div>
                    <p className="text-[11px] font-black text-[#4A3425] leading-tight">
                      {hat.nameVi}
                    </p>
                    {equipped ? (
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#739E53] text-white text-[10px] font-extrabold">
                        <Check className="w-2.5 h-2.5" /> Đang đội
                      </span>
                    ) : unlocked ? (
                      <span className="px-2 py-0.5 rounded-full bg-[#EFE3CB] text-[#5C4033] text-[10px] font-extrabold">
                        Đội ngay
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-black ${
                          canAfford
                            ? 'bg-[#FCE4B3] text-[#7A4B12] border border-[#E5BA67]'
                            : 'bg-[#EAE0CE] text-[#9A8570]'
                        }`}
                      >
                        <Lock className="w-2.5 h-2.5" /> {hat.priceFish} 🐟
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* TAB 2: BREEDS */}
          {tab === 'breeds' && (
            <div className="space-y-2.5">
              <p className="text-[11px] font-bold text-[#7E6351] px-1">
                💡 Các bé mèo đã mở khóa (ngoài Bếp trưởng) sẽ tự động ra đứng phụ bếp trong khu rừng của bạn!
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {CAT_BREEDS.map((breed) => {
                  const unlocked = camp.unlockedBreeds.includes(breed.id);
                  const equipped = camp.equippedBreed === breed.id;
                  const canAfford = camp.fish >= breed.priceFish;

                  return (
                    <button
                      key={breed.id}
                      type="button"
                      onClick={() => handleBreedClick(breed.id, breed.priceFish)}
                      className={`p-3 rounded-2xl border-2 text-center transition-all cursor-pointer flex flex-col items-center justify-between gap-1.5 ${
                        equipped
                          ? 'bg-[#EEF6E4] border-[#739E53] shadow-[0_3px_0_0_#658E47]'
                          : unlocked
                            ? 'bg-[#FFFDF7] border-[#DEC9A6] hover:border-[#C2A477]'
                            : 'bg-[#F8F0DF] border-[#E3D2B5] hover:border-[#C9AC80]'
                      }`}
                    >
                      <CatSprite
                        breed={breed.id}
                        hat={equipped ? camp.equippedHat : 'none'}
                        mood={
                          breed.id === 'russian'
                            ? 'scream'
                            : breed.id === 'siamese'
                              ? 'huh'
                              : breed.id === 'calico'
                                ? 'smug'
                                : breed.id === 'white'
                                  ? 'crying_thumb'
                                  : 'sideeye'
                        }
                        showShadow
                        className="w-18 shrink-0"
                      />
                      <div className="space-y-0.5">
                        <p className="text-xs font-black text-[#4A3425] leading-tight">{breed.nameVi}</p>
                        <p className="text-[10px] font-semibold text-[#7E6351] leading-snug">
                          {breed.taglineVi}
                        </p>
                      </div>
                      {equipped ? (
                        <span className="inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full bg-[#739E53] text-white text-[10px] font-extrabold whitespace-nowrap">
                          <Check className="w-2.5 h-2.5" /> Bếp trưởng
                        </span>
                      ) : unlocked ? (
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EFE3CB] text-[#5C4033] text-[10px] font-extrabold whitespace-nowrap">
                          Chọn làm chính
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black whitespace-nowrap ${
                            canAfford
                              ? 'bg-[#FCE4B3] text-[#7A4B12] border border-[#E5BA67]'
                              : 'bg-[#EAE0CE] text-[#9A8570]'
                          }`}
                        >
                          <Lock className="w-2.5 h-2.5" /> Mở {breed.priceFish} 🐟
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: SASS LEVEL */}
          {tab === 'personality' && (
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[#7E6351] px-1">
                Chọn mức độ cà khịa của <strong>{settings.catName || DEFAULT_CAT_NAME}</strong> (áp dụng cho cả lời nhắc 0 token ở Trang chủ lẫn 1 câu nhận xét khi AI chấm Nói/Viết):
              </p>
              {SASS_LEVEL_META.map((item) => {
                const active = sassLevel === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onUpdateSettings({ catSassLevel: item.id });
                      setNotice(`Đã đổi tính cách mèo sang: ${item.labelVi} ${item.emoji}`);
                      triggerPreviewBoing();
                    }}
                    className={`w-full p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      active
                        ? 'bg-[#EEF6E4] border-[#739E53] shadow-[0_3px_0_0_#658E47]'
                        : 'bg-[#FFFDF7] border-[#DEC9A6] hover:border-[#C2A477]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{item.emoji}</span>
                      <div>
                        <p className="text-sm font-black text-[#4A3425]">{item.labelVi}</p>
                        <p className="text-[11px] font-semibold text-[#7E6351] mt-0.5">
                          {item.descVi}
                        </p>
                      </div>
                    </div>
                    {active && (
                      <span className="w-6 h-6 rounded-full bg-[#739E53] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t-2 border-[#E6D4B7] bg-[#FBF4E4]">
          <Button3D variant="emerald" size="md" fullWidth onClick={onClose}>
            Quay lại Bếp Súp 🍲
          </Button3D>
        </div>
      </div>
    </div>
  );
};
