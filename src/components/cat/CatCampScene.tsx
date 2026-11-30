import React, { useMemo, useState } from 'react';
import { Moon, Pencil, Shirt, Sparkles, Sun } from 'lucide-react';
import { DEFAULT_CAT_NAME, SASS_LEVEL_META } from '../../constants/catCamp';
import { pickContextQuip, pickMoodQuip, pickPokeQuip } from '../../constants/catDialogue';
import type {
  ActiveTab,
  CatBreedId,
  CatCampState,
  CatMood,
  UserSettings,
  UserStats,
} from '../../types';
import { CatSprite, MEME_MOOD_META } from './CatSprite';

const MEME_ORDER: CatMood[] = [
  'sideeye',
  'crying_thumb',
  'huh',
  'smug',
  'scream',
  'deadpan',
  'happy',
];

interface CatCampSceneProps {
  settings: UserSettings;
  stats: UserStats;
  camp: CatCampState;
  dueVocabCount: number;
  completedGrammarCount: number;
  onPokeCat: () => void;
  onOpenWardrobe: () => void;
  onNavigate: (tab: ActiveTab, subAction?: string) => void;
}

export const CatCampScene: React.FC<CatCampSceneProps> = ({
  settings,
  stats,
  camp,
  dueVocabCount,
  completedGrammarCount,
  onPokeCat,
  onOpenWardrobe,
  onNavigate,
}) => {
  const realHour = new Date().getHours();
  const defaultNight = realHour >= 18 || realHour < 6;

  const [nightOverride, setNightOverride] = useState<boolean | null>(null);
  const [boinging, setBoinging] = useState(false);
  const [heartPopKey, setHeartPopKey] = useState<number | null>(null);
  const [pokeOverride, setPokeOverride] = useState<{ text: string; mood: CatMood } | null>(null);
  const [quipSeed, setQuipSeed] = useState(0);

  const isNight = nightOverride ?? defaultNight;

  const catName = (settings.catName || DEFAULT_CAT_NAME).trim() || DEFAULT_CAT_NAME;
  const sassLevel = settings.catSassLevel || 'sassy';
  const sassMeta = SASS_LEVEL_META.find((s) => s.id === sassLevel) ?? SASS_LEVEL_META[1];

  const dailyPct = Math.min(100, Math.round((stats.todayXP / settings.dailyGoalXP) * 100));
  const goalReached = stats.todayXP >= settings.dailyGoalXP;

  const contextQuip = useMemo(
    () =>
      pickContextQuip(
        {
          catName,
          sassLevel,
          todayXP: stats.todayXP,
          dailyGoalXP: settings.dailyGoalXP,
          streak: stats.streak,
          totalXP: stats.totalXP,
          dueVocabCount,
          completedGrammarCount,
          hour: realHour,
          level: settings.level,
        },
        quipSeed,
      ),
    [
      catName,
      completedGrammarCount,
      dueVocabCount,
      realHour,
      quipSeed,
      sassLevel,
      settings.dailyGoalXP,
      settings.level,
      stats.streak,
      stats.todayXP,
      stats.totalXP,
    ],
  );

  const activeQuip = pokeOverride ?? contextQuip;

  // Show up to 2 unlocked helper cats chilling in the clearing
  const helperCats = useMemo<CatBreedId[]>(() => {
    return camp.unlockedBreeds.filter((b) => b !== camp.equippedBreed).slice(0, 2);
  }, [camp.equippedBreed, camp.unlockedBreeds]);

  const handleTapCat = () => {
    onPokeCat();
    setBoinging(false);
    window.requestAnimationFrame(() => setBoinging(true));
    setHeartPopKey(Date.now());

    const nextPoke = pickPokeQuip(
      {
        catName,
        sassLevel,
        todayXP: stats.todayXP,
        dailyGoalXP: settings.dailyGoalXP,
        streak: stats.streak,
        totalXP: stats.totalXP,
        dueVocabCount,
        completedGrammarCount,
        hour: realHour,
        level: settings.level,
      },
      camp.petCount + 1,
    );
    // Guarantee fresh meme expression on every tap so the cat feels super alive!
    const nextMood =
      nextPoke.mood === activeQuip.mood
        ? MEME_ORDER[(MEME_ORDER.indexOf(activeQuip.mood) + 1) % MEME_ORDER.length]
        : nextPoke.mood;
    setPokeOverride({ text: nextPoke.text, mood: nextMood });
    window.setTimeout(() => setBoinging(false), 520);
  };

  const handleSelectMemeMood = (mood: CatMood) => {
    setBoinging(false);
    window.requestAnimationFrame(() => setBoinging(true));
    setHeartPopKey(Date.now());
    setPokeOverride({ text: pickMoodQuip(mood, sassLevel), mood });
    window.setTimeout(() => setBoinging(false), 520);
  };

  const handleCycleContextQuip = () => {
    setPokeOverride(null);
    setQuipSeed((s) => s + 1);
  };

  return (
    <section className="rounded-[1.65rem] overflow-hidden border-2 border-[#C8AC82] shadow-[0_4px_0_0_#BAA074] bg-[#FFFDF6]">
      {/* Cozy Cats & Soup Wooden Signboard Header */}
      <div className="px-3 py-2 bg-gradient-to-b from-[#F9EED7] to-[#F2E2BF] border-b-2 border-[#D9BE94] flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-sm shrink-0">{isNight ? '🌙' : '🌿'}</span>
          <span className="text-xs font-black text-[#4A3425] truncate">Bếp {catName}</span>
          <button
            type="button"
            onClick={onOpenWardrobe}
            className="w-5 h-5 rounded-md bg-[#FFFDF6] border border-[#D4B88E] text-[#7A5C47] hover:text-[#4A3425] flex items-center justify-center shrink-0 cursor-pointer"
            title="Đổi tên & tủ đồ của mèo"
          >
            <Pencil className="w-2.5 h-2.5" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenWardrobe}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-[#FFFDF6] border-2 border-[#D6BA8E] text-[#5C4033] text-xs font-black hover:bg-amber-50 active:scale-95 transition-transform cursor-pointer"
            title="Cá khô để đổi mũ & mèo mới"
          >
            <span>🐟</span>
            <span>{camp.fish}</span>
          </button>
          <button
            type="button"
            onClick={onOpenWardrobe}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#739E53] hover:bg-[#668E48] text-[#FFFDF6] border-b-2 border-[#4F7434] text-xs font-extrabold active:translate-y-0.5 transition-all cursor-pointer"
          >
            <Shirt className="w-3.5 h-3.5" />
            <span>Tủ đồ</span>
          </button>
        </div>
      </div>

      {/* LUSH HAND-PAINTED WATERCOLOR CATS & SOUP DIORAMA */}
      <div className="relative w-full aspect-[4/3] select-none overflow-hidden bg-[#D7E6C8]">
        {/* Watercolor Forest Clearing Backdrop */}
        <img
          src={isNight ? '/art/camp-night.webp' : '/art/camp-day.webp'}
          alt={isNight ? 'Khu rừng nấu súp ban đêm' : 'Khu rừng nấu súp ban ngày'}
          draggable={false}
          className="w-full h-full object-cover block pointer-events-none transition-opacity duration-500"
        />

        {/* Animated Campfire Glow Overlay (stronger as user studies more!) */}
        {stats.todayXP > 0 && (
          <div
            className="absolute left-[22%] bottom-[13%] w-[28%] h-[32%] rounded-full pointer-events-none animate-soup-glow"
            style={{
              background: goalReached
                ? 'radial-gradient(circle, rgba(255,214,96,0.58) 0%, rgba(255,168,72,0) 72%)'
                : 'radial-gradient(circle, rgba(255,196,92,0.38) 0%, rgba(255,168,72,0) 70%)',
            }}
          />
        )}

        {/* Animated Rising Aromatic Steam Wisps above Cauldron */}
        <svg
          viewBox="0 0 100 100"
          className="absolute left-[27%] bottom-[38%] w-[18%] h-[28%] pointer-events-none overflow-visible"
          aria-hidden="true"
        >
          <g fill="none" stroke="#FFFDF6" strokeWidth="3.5" strokeLinecap="round">
            <path d="M30 82 Q22 60 32 42" className="animate-soup-steam" opacity="0.85" />
            <path d="M52 78 Q62 54 50 32" className="animate-soup-steam-delay" opacity="0.9" />
            <path d="M72 82 Q64 60 74 42" className="animate-soup-steam-delay2" opacity="0.8" />
          </g>
          {goalReached && (
            <text x="44" y="28" fontSize="18" className="animate-soup-steam">
              ✨
            </text>
          )}
        </svg>

        {/* Soft Drifting Fireflies in Night Mode */}
        {isNight && (
          <div className="absolute inset-0 pointer-events-none">
            <span className="absolute left-[18%] top-[52%] w-1.5 h-1.5 rounded-full bg-[#FFE885] shadow-[0_0_6px_#FFE885] animate-star-twinkle" />
            <span className="absolute left-[50%] top-[44%] w-1.5 h-1.5 rounded-full bg-[#FFE885] shadow-[0_0_6px_#FFE885] animate-star-twinkle" />
            <span className="absolute right-[20%] top-[48%] w-2 h-2 rounded-full bg-[#FFE885] shadow-[0_0_8px_#FFE885] animate-star-twinkle" />
          </div>
        )}

        {/* Helper Cat 1 (unlocked extra breed chilling near back clearing) */}
        {helperCats[0] && (
          <button
            type="button"
            onClick={onOpenWardrobe}
            className="absolute left-[46%] bottom-[31%] w-[16%] cursor-pointer transition-transform hover:scale-105 active:scale-95"
            title="Mèo phụ bếp — Bấm để mở Tủ đồ & Đàn mèo"
          >
            <CatSprite
              breed={helperCats[0]}
              hat="leaf"
              mood="happy"
              showShadow
              nightTint={isNight}
              className="w-full"
            />
          </button>
        )}

        {/* Helper Cat 2 */}
        {helperCats[1] && (
          <button
            type="button"
            onClick={onOpenWardrobe}
            className="absolute left-[75%] bottom-[29%] w-[15%] cursor-pointer transition-transform hover:scale-105 active:scale-95"
            title="Mèo phụ bếp — Bấm để mở Tủ đồ & Đàn mèo"
          >
            <CatSprite
              breed={helperCats[1]}
              hat="none"
              mood="huh"
              showShadow
              nightTint={isNight}
              className="w-full"
            />
          </button>
        )}

        {/* HERO MEME CAT standing seamlessly on the open packed-earth clearing! */}
        <button
          type="button"
          onClick={handleTapCat}
          className="absolute left-[50%] bottom-[11%] w-[32%] cursor-pointer focus:outline-none"
          aria-label={`Chọt vào ${catName}`}
          title={`Chọt vào ${catName} để xem 7 biểu cảm meme mèo!`}
        >
          {heartPopKey && (
            <span
              key={heartPopKey}
              className="absolute -top-9 right-0 text-lg pointer-events-none animate-heart-pop z-10"
            >
              {sassLevel === 'savage' ? '💢' : sassLevel === 'gentle' ? '💛' : '🐾'}
            </span>
          )}
          <CatSprite
            breed={camp.equippedBreed}
            hat={camp.equippedHat}
            mood={activeQuip.mood}
            boinging={boinging}
            showMoodBadge
            showShadow
            nightTint={isNight}
            className="w-full"
          />
        </button>

        {/* Top-Left Soup Progress Pill (Cats & Soup HUD style) */}
        <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#FFFDF6]/92 border-2 border-[#CBB087] shadow-xs flex items-center gap-1.5 text-[11px] font-black text-[#4A3425]">
          <span>🍲</span>
          <span>
            {stats.todayXP}/{settings.dailyGoalXP} XP
          </span>
          <span className="text-[#5A863D]">({dailyPct}%)</span>
        </div>

        {/* Top-Right Day/Night Ambience Toggle */}
        <button
          type="button"
          onClick={() => setNightOverride(!isNight)}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[#FFFDF6]/90 hover:bg-[#FFFDF6] border-2 border-[#CBB087] text-[#5C4033] flex items-center justify-center shadow-xs active:scale-95 transition-transform cursor-pointer"
          title={isNight ? 'Xem khung cảnh ban ngày' : 'Xem khung cảnh đêm sao'}
          aria-label="Đổi cảnh sáng hoặc đêm"
        >
          {isNight ? <Sun className="w-4 h-4 text-[#D98829]" /> : <Moon className="w-4 h-4 text-[#5A6C94]" />}
        </button>
      </div>

      {/* 4 Tappable Cozy Wooden Station Tiles (Unobstructed below diorama!) */}
      <div className="px-2.5 py-2.5 bg-[#EFE2C6] border-t-2 border-[#D9BE94] grid grid-cols-4 gap-1.5">
        <button
          type="button"
          onClick={() => onNavigate('grammar')}
          className="py-1.5 px-1 rounded-2xl bg-[#FFFDF6] hover:bg-[#FFF8E6] border-2 border-[#CEB286] border-b-[3.5px] active:translate-y-0.5 text-center transition-all cursor-pointer"
        >
          <div className="text-sm leading-none">🥕</div>
          <div className="text-[10px] font-black text-[#4A3425] mt-1 truncate">Ngữ pháp</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('speaking')}
          className="py-1.5 px-1 rounded-2xl bg-[#FFFDF6] hover:bg-[#FFF8E6] border-2 border-[#CEB286] border-b-[3.5px] active:translate-y-0.5 text-center transition-all cursor-pointer"
        >
          <div className="text-sm leading-none">🔥</div>
          <div className="text-[10px] font-black text-[#4A3425] mt-1 truncate">Luyện nói</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('writing')}
          className="py-1.5 px-1 rounded-2xl bg-[#FFFDF6] hover:bg-[#FFF8E6] border-2 border-[#CEB286] border-b-[3.5px] active:translate-y-0.5 text-center transition-all cursor-pointer"
        >
          <div className="text-sm leading-none">🧂</div>
          <div className="text-[10px] font-black text-[#4A3425] mt-1 truncate">Luyện viết</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('vocab', dueVocabCount > 0 ? 'flashcards' : 'deck')}
          className="relative py-1.5 px-1 rounded-2xl bg-[#FFFDF6] hover:bg-[#FFF8E6] border-2 border-[#CEB286] border-b-[3.5px] active:translate-y-0.5 text-center transition-all cursor-pointer"
        >
          {dueVocabCount > 0 && (
            <span className="absolute -top-1.5 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#DF636D] text-white text-[9px] font-black flex items-center justify-center border-2 border-[#EFE2C6]">
              {dueVocabCount > 9 ? '9+' : dueVocabCount}
            </span>
          )}
          <div className="text-sm leading-none">🐟</div>
          <div className="text-[10px] font-black text-[#4A3425] mt-1 truncate">Từ vựng</div>
        </button>
      </div>

      {/* Stitched Parchment Sassy Cat Speech Bubble (0 Token Local Brain!) */}
      <div className="p-3 bg-[#FFFDF6] border-t-2 border-[#E4D1B1]">
        <div className="soup-stitched-box p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F5E3BD] border border-[#DCBD85] text-[#4A3425] text-[10px] font-black">
              {sassMeta.emoji} {catName}
            </span>
            <span className="text-[10px] font-bold text-[#94785E]">
              Chạm vào mèo để trêu ({camp.petCount} lần)
            </span>
          </div>

          <p className="text-[13px] font-extrabold text-[#4A3425] leading-relaxed">
            “{activeQuip.text}”
          </p>

          {/* Interactive 7-Meme Expression Switcher Bar! */}
          <div className="flex items-center justify-between gap-1 pt-0.5">
            {MEME_ORDER.map((m) => {
              const info = MEME_MOOD_META[m];
              const active = activeQuip.mood === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleSelectMemeMood(m)}
                  title={info.labelVi}
                  className={`flex-1 py-1 rounded-xl border text-center transition-all cursor-pointer active:scale-90 ${
                    active
                      ? 'bg-[#FCE3A6] border-[#D9A74A] shadow-xs scale-105'
                      : 'bg-[#FFFDF6] border-[#E3CFAF] hover:bg-[#FAF0DB]'
                  }`}
                >
                  <span className="text-sm leading-none block">{info.emoji}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              onClick={handleTapCat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FCE9C8] hover:bg-[#F7DCAD] border-2 border-[#DFBC85] border-b-[3px] active:translate-y-0.5 text-[#5E3C1D] text-xs font-black transition-all cursor-pointer"
            >
              <span>🐾</span> Chọt {catName}
            </button>

            <button
              type="button"
              onClick={handleCycleContextQuip}
              className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#85674D] hover:text-[#4A3425] cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E58541]" />
              Đổi câu khịa
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
