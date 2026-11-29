import React, { useId } from 'react';
import { getBreedMeta } from '../../constants/catCamp';
import type { CatBreedId, CatHatId, CatMood } from '../../types';

interface CatSpriteProps {
  breed: CatBreedId;
  hat?: CatHatId;
  mood?: CatMood;
  boinging?: boolean;
  showMoodBadge?: boolean;
  showShadow?: boolean;
  nightTint?: boolean;
  className?: string;
}

// Calibrated directly to camp-day.webp (#694F2B) and hand-painted cat reference (#6D462F)
const PENCIL = '#6B4E38';
const EYE_COCOA = '#563B2B';
const NOSE_PINK = '#E79A99';
const TONGUE_CORAL = '#E58E92';

export const MEME_MOOD_META: Record<CatMood, { labelVi: string; emoji: string }> = {
  sideeye: { labelVi: 'Liếc xéo', emoji: '👀' },
  crying_thumb: { labelVi: 'Khóc giơ 👍', emoji: '😿' },
  huh: { labelVi: 'Huh?!', emoji: '❓' },
  smug: { labelVi: 'Cười đểu', emoji: '😼' },
  scream: { labelVi: 'Cục súc', emoji: '💢' },
  deadpan: { labelVi: 'Hết cứu', emoji: '😑' },
  happy: { labelVi: 'Happy~', emoji: '✨' },
};

interface BreedPalette {
  furTop: string;
  furMid: string;
  furShadow: string;
  washPatch: string;
  belly: string;
  muzzle: string;
  earInner: string;
  stripe: string;
  isDarkUpper?: boolean;
}

// Soft muted pastel watercolor swatches harmonized with the cozy forest clearing
const BREED_PALETTES: Record<CatBreedId, BreedPalette> = {
  cheese: {
    furTop: '#FCE0B8',
    furMid: '#F8CE9B',
    furShadow: '#EDBA80',
    washPatch: '#F4BE82',
    belly: '#FCF6E4',
    muzzle: '#FDF8EC',
    earInner: '#F6C6C3',
    stripe: '#DF9B63',
  },
  calico: {
    furTop: '#FCF8EE',
    furMid: '#F7EEDF',
    furShadow: '#E8DAC4',
    washPatch: '#EFE2CE',
    belly: '#FFFDF7',
    muzzle: '#FFFDF7',
    earInner: '#F6C6C6',
    stripe: '#DF9B63',
  },
  tuxedo: {
    furTop: '#786D65',
    furMid: '#645A53',
    furShadow: '#514842',
    washPatch: '#4B423C',
    belly: '#FBF6EA',
    muzzle: '#FBF6EA',
    earInner: '#EBB9BC',
    stripe: '#4A413B',
    isDarkUpper: true,
  },
  siamese: {
    furTop: '#F8EEDC',
    furMid: '#EEDEC5',
    furShadow: '#DFC9AA',
    washPatch: '#DFC7A4',
    belly: '#FCF6E9',
    muzzle: '#8E6D5A',
    earInner: '#CFA799',
    stripe: '#7D5E4D',
    isDarkUpper: true,
  },
  russian: {
    furTop: '#CBD4DD',
    furMid: '#B4C0CC',
    furShadow: '#9AA8B7',
    washPatch: '#9DAAB9',
    belly: '#EAEFF4',
    muzzle: '#E3EAF1',
    earInner: '#ECC2C7',
    stripe: '#8493A3',
  },
  white: {
    furTop: '#FFFDF7',
    furMid: '#FAF3E4',
    furShadow: '#ECE0CA',
    washPatch: '#EFE3CD',
    belly: '#FFF9EC',
    muzzle: '#FFFDF8',
    earInner: '#F7C5CA',
    stripe: '#DFCCB0',
  },
};

/**
 * 7 Iconic Internet Cat Meme Expressions rendered in soft Cats & Soup colored-pencil & watercolor wash!
 */
const MemeFace: React.FC<{
  mood: CatMood;
  breed: CatBreedId;
  pal: BreedPalette;
  blushGradId: string;
}> = ({ mood, breed, pal, blushGradId }) => {
  const isSiamese = breed === 'siamese';
  const isDarkUpper = breed === 'tuxedo';
  const browStroke = isDarkUpper ? '#FBF3E2' : PENCIL;
  const irisColor = isSiamese ? '#6492B4' : EYE_COCOA;

  return (
    <g>
      {/* Soft diffused watercolor peach-apricot cheek blushes (matching #FABF96) */}
      <ellipse cx="45" cy="105" rx="15" ry="9" fill={`url(#${blushGradId})`} />
      <ellipse cx="135" cy="105" rx="15" ry="9" fill={`url(#${blushGradId})`} />

      {/* Delicate colored-pencil blush hatch lines */}
      {(mood === 'happy' || mood === 'smug' || mood === 'crying_thumb' || mood === 'sideeye') && (
        <g stroke="#DF9386" strokeWidth="1.05" strokeLinecap="round" opacity="0.6">
          <path d="M40 104 L38.5 107.5 M44.5 104 L43 107.5 M49 104 L47.5 107.5" />
          <path d="M131 104 L129.5 107.5 M135.5 104 L134 107.5 M140 104 L138.5 107.5" />
        </g>
      )}

      {/* Soft cream muzzle wash */}
      {breed !== 'siamese' && (
        <ellipse cx="90" cy="105" rx="22" ry="13" fill={pal.muzzle} opacity="0.88" />
      )}

      {/* ============ MEME 1: SIDE-EYE KHINH BỈ ("Ủa rồi sao?") ============ */}
      {mood === 'sideeye' && (
        <g>
          <path
            d="M48 90.5 Q60 88 73 91.5 C73 100.5 50 100.5 48 90.5 Z"
            fill="#FCF9F0"
            stroke={PENCIL}
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <circle cx="53.5" cy="94" r="4.1" fill={irisColor} />
          <circle cx="52.2" cy="92.8" r="1.35" fill="#FFFDF8" />
          <path d="M45 89.5 L75 91" stroke={PENCIL} strokeWidth="2.3" strokeLinecap="round" />
          <path d="M52 101 Q62 102.8 70 100.5" fill="none" stroke={PENCIL} strokeWidth="1" opacity="0.4" strokeLinecap="round" />

          <path
            d="M107 91.5 Q120 88 132 90.5 C130 99.5 107 99.5 107 91.5 Z"
            fill="#FCF9F0"
            stroke={PENCIL}
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <circle cx="113.5" cy="94" r="4.1" fill={irisColor} />
          <circle cx="112.2" cy="92.8" r="1.35" fill="#FFFDF8" />
          <path d="M105 91 L135 89" stroke={PENCIL} strokeWidth="2.3" strokeLinecap="round" />
          <path d="M110 100.5 Q120 102.3 128 100" fill="none" stroke={PENCIL} strokeWidth="1" opacity="0.4" strokeLinecap="round" />

          {/* Asymmetrical sassy pencil brows */}
          <path d="M55 82.5 L70 85" stroke={browStroke} strokeWidth="1.9" strokeLinecap="round" />
          <path d="M111 83 Q121 76.5 130 81" fill="none" stroke={browStroke} strokeWidth="1.9" strokeLinecap="round" />

          {/* Tiny soft pink nose + smug smirk + cheeky pastel blep tongue */}
          <path d="M86.5 98.5 Q90 96.8 93.5 98.5 Q90 102 86.5 98.5 Z" fill={NOSE_PINK} stroke={PENCIL} strokeWidth="1.3" />
          <path d="M78 106 Q84 110.5 90 105 Q96 110.5 104 104.5" fill="none" stroke={PENCIL} strokeWidth="1.75" strokeLinecap="round" />
          <path d="M91 107 C92 116 100 115.5 99.5 106.8 Z" fill={TONGUE_CORAL} stroke={PENCIL} strokeWidth="1.45" strokeLinejoin="round" />
          <path d="M95.5 107.8 L95.8 111.8" stroke="#B65B60" strokeWidth="1" strokeLinecap="round" />
        </g>
      )}

      {/* ============ MEME 2: CRYING THUMBS-UP CAT (Khóc rưng rưng giơ 👍) ============ */}
      {mood === 'crying_thumb' && (
        <g>
          {/* Soft warm cocoa teary eyes (not pitch black!) */}
          <g>
            <ellipse cx="62" cy="92" rx="12" ry="11.2" fill={EYE_COCOA} stroke={PENCIL} strokeWidth="1.7" />
            <ellipse cx="57.5" cy="87.5" rx="4.2" ry="3.4" fill="#FFFDF8" opacity="0.92" />
            <circle cx="67" cy="86.5" r="2" fill="#FFFDF8" opacity="0.88" />
            {/* Soft watercolor pool of tears */}
            <ellipse cx="62" cy="98" rx="8" ry="4" fill="#CFE7EF" opacity="0.84" />
            <ellipse cx="60" cy="97.5" rx="3.8" ry="1.6" fill="#FFFDF8" opacity="0.88" />
            <path d="M51 101 C47.5 106.5 49.5 112 53 111.2 C56.5 110.2 55.5 104.5 51 101 Z" fill="#CFE7EF" stroke="#85ABBD" strokeWidth="1.15" />

            <ellipse cx="118" cy="92" rx="12" ry="11.2" fill={EYE_COCOA} stroke={PENCIL} strokeWidth="1.7" />
            <ellipse cx="113.5" cy="87.5" rx="4.2" ry="3.4" fill="#FFFDF8" opacity="0.92" />
            <circle cx="123" cy="86.5" r="2" fill="#FFFDF8" opacity="0.88" />
            <ellipse cx="118" cy="98" rx="8" ry="4" fill="#CFE7EF" opacity="0.84" />
            <ellipse cx="116" cy="97.5" rx="3.8" ry="1.6" fill="#FFFDF8" opacity="0.88" />
            <path d="M129 101 C132.5 106.5 130.5 112 127 111.2 C123.5 110.2 124.5 104.5 129 101 Z" fill="#CFE7EF" stroke="#85ABBD" strokeWidth="1.15" />
          </g>

          {/* Worried upturned eyebrows */}
          <path d="M50 78.5 Q60 76.5 69 73" fill="none" stroke={browStroke} strokeWidth="1.9" strokeLinecap="round" />
          <path d="M130 78.5 Q120 76.5 111 73" fill="none" stroke={browStroke} strokeWidth="1.9" strokeLinecap="round" />

          {/* Tiny pink nose + quivering wavy frown */}
          <path d="M86.5 100 Q90 98.2 93.5 100 Q90 103.5 86.5 100 Z" fill={NOSE_PINK} stroke={PENCIL} strokeWidth="1.3" />
          <path
            d="M79 111.5 Q84 107 90 109.5 Q96 107 101 111.5"
            fill="none"
            stroke={PENCIL}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* ============ MEME 3: "HUH?!" BLANK STARE CAT (Trố mắt đơ người) ============ */}
      {mood === 'huh' && (
        <g>
          <circle cx="60" cy="91" r="11.8" fill="#FCF9F0" stroke={PENCIL} strokeWidth="1.7" />
          <circle cx="60.5" cy="91.5" r="3.2" fill={EYE_COCOA} />
          <circle cx="59.4" cy="90.3" r="1.1" fill="#FFFDF8" />

          <circle cx="120" cy="93" r="10.2" fill="#FCF9F0" stroke={PENCIL} strokeWidth="1.7" />
          <circle cx="119.5" cy="92.5" r="2.9" fill={EYE_COCOA} />
          <circle cx="118.5" cy="91.5" r="1" fill="#FFFDF8" />

          <path d="M53 75 Q60 72 67 75" fill="none" stroke={browStroke} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M114 78.5 L125 77.5" stroke={browStroke} strokeWidth="1.8" strokeLinecap="round" />

          <path d="M86.5 99.5 Q90 97.8 93.5 99.5 Q90 102.8 86.5 99.5 Z" fill={NOSE_PINK} stroke={PENCIL} strokeWidth="1.3" />
          <ellipse cx="90" cy="109.5" rx="4.8" ry="5.8" fill={TONGUE_CORAL} stroke={PENCIL} strokeWidth="1.65" />

          {/* Hand-drawn pencil "?" marks with soft cream halo */}
          <text
            x="146"
            y="67"
            fill="#C77842"
            stroke="#FDF8EC"
            strokeWidth="3.5"
            paintOrder="stroke"
            fontSize="18"
            fontWeight="900"
            fontFamily="Nunito, sans-serif"
            transform="rotate(12 146 67)"
          >
            ?
          </text>
          <text
            x="22"
            y="72"
            fill="#947459"
            stroke="#FDF8EC"
            strokeWidth="3"
            paintOrder="stroke"
            fontSize="13"
            fontWeight="900"
            fontFamily="Nunito, sans-serif"
            transform="rotate(-14 22 72)"
          >
            ?
          </text>
        </g>
      )}

      {/* ============ MEME 4: SMUG MENACE CAT (Cười đểu nham hiểm + răng nanh) ============ */}
      {mood === 'smug' && (
        <g>
          <path
            d="M48 93 Q61 85 73 93 C71 100.5 51 100.5 48 93 Z"
            fill="#FCF9F0"
            stroke={PENCIL}
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <circle cx="65" cy="94" r="4.2" fill={irisColor} />
          <circle cx="66.3" cy="92.8" r="1.3" fill="#FFFDF8" />
          <path d="M46 91.5 Q61 83 75 92.5" fill="none" stroke={PENCIL} strokeWidth="2.3" strokeLinecap="round" />

          <path
            d="M107 93 Q119 85 132 93 C129 100.5 109 100.5 107 93 Z"
            fill="#FCF9F0"
            stroke={PENCIL}
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <circle cx="123" cy="94" r="4.2" fill={irisColor} />
          <circle cx="124.3" cy="92.8" r="1.3" fill="#FFFDF8" />
          <path d="M105 92.5 Q119 83 134 91.5" fill="none" stroke={PENCIL} strokeWidth="2.3" strokeLinecap="round" />

          <path d="M51 81 Q63 78 73 83.5" fill="none" stroke={browStroke} strokeWidth="1.9" strokeLinecap="round" />
          <path d="M107 83.5 Q118 76 130 80.5" fill="none" stroke={browStroke} strokeWidth="1.9" strokeLinecap="round" />

          <path d="M86.5 98.5 Q90 96.8 93.5 98.5 Q90 102 86.5 98.5 Z" fill={NOSE_PINK} stroke={PENCIL} strokeWidth="1.3" />
          <path
            d="M73 105 Q83 113.5 90 105 Q97 113.5 109 102.5"
            fill="none"
            stroke={PENCIL}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M101 107.2 L104.2 112.4 L106.2 105.4 Z" fill="#FFFDF8" stroke={PENCIL} strokeWidth="1.25" strokeLinejoin="round" />
        </g>
      )}

      {/* ============ MEME 5: SCREAMING ANGRY CAT (Cục súc hét AAAA!) ============ */}
      {mood === 'scream' && (
        <g>
          <circle cx="60" cy="89" r="11.4" fill="#FCF9F0" stroke={PENCIL} strokeWidth="1.75" />
          <circle cx="62" cy="90" r="2.7" fill={EYE_COCOA} />
          <circle cx="120" cy="89" r="11.4" fill="#FCF9F0" stroke={PENCIL} strokeWidth="1.75" />
          <circle cx="118" cy="90" r="2.7" fill={EYE_COCOA} />

          {/* Furious V-brows */}
          <path d="M47 76 L73 84" stroke={PENCIL} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M133 76 L107 84" stroke={PENCIL} strokeWidth="2.6" strokeLinecap="round" />

          {/* Soft terracotta comic anger cross */}
          <g stroke="#D96B6B" strokeWidth="2.1" strokeLinecap="round" fill="none">
            <path d="M126 62 Q130 65.5 134 62" />
            <path d="M126 71 Q130 67.5 134 71" />
            <path d="M124 64 Q128 66.5 124 69" />
            <path d="M136 64 Q132 66.5 136 69" />
          </g>

          <path d="M86.5 97 Q90 95.3 93.5 97 Q90 100.3 86.5 97 Z" fill={NOSE_PINK} stroke={PENCIL} strokeWidth="1.3" />
          <path
            d="M73 114 C73 102 107 102 107 114 C107 122.5 73 122.5 73 114 Z"
            fill="#B75760"
            stroke={PENCIL}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <ellipse cx="90" cy="117.3" rx="9.5" ry="3.9" fill={TONGUE_CORAL} />
          <path d="M78 106.5 L80.5 111 L83 105.5 Z" fill="#FFFDF8" stroke={PENCIL} strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M102 106.5 L99.5 111 L97 105.5 Z" fill="#FFFDF8" stroke={PENCIL} strokeWidth="1.15" strokeLinejoin="round" />
        </g>
      )}

      {/* ============ MEME 6: DEADPAN "HẾT CỨU" CAT (Mắt chết vô cảm) ============ */}
      {mood === 'deadpan' && (
        <g>
          <path
            d="M48 91 L74 91 C73 99.5 49 99.5 48 91 Z"
            fill="#FCF9F0"
            stroke={PENCIL}
            strokeWidth="1.65"
          />
          <circle cx="61" cy="94" r="3.2" fill={EYE_COCOA} />
          <path d="M46 90.5 L76 90.5" stroke={PENCIL} strokeWidth="2.3" strokeLinecap="round" />
          <path d="M52 101.8 Q61 104.5 70 101.8" fill="none" stroke="#9B8270" strokeWidth="1.15" opacity="0.6" strokeLinecap="round" />

          <path
            d="M106 91 L132 91 C131 99.5 107 99.5 106 91 Z"
            fill="#FCF9F0"
            stroke={PENCIL}
            strokeWidth="1.65"
          />
          <circle cx="119" cy="94" r="3.2" fill={EYE_COCOA} />
          <path d="M104 90.5 L134 90.5" stroke={PENCIL} strokeWidth="2.3" strokeLinecap="round" />
          <path d="M110 101.8 Q119 104.5 128 101.8" fill="none" stroke="#9B8270" strokeWidth="1.15" opacity="0.6" strokeLinecap="round" />

          <path d="M86.5 99 Q90 97.5 93.5 99 Q90 102.2 86.5 99 Z" fill={NOSE_PINK} stroke={PENCIL} strokeWidth="1.3" />
          <path d="M80 109 L100 109" stroke={PENCIL} strokeWidth="1.85" strokeLinecap="round" />

          <g stroke="#8E969E" strokeWidth="1.5" strokeLinecap="round" opacity="0.65">
            <path d="M142 63 L142 75 M147 66 L147 78 M152 63 L152 74" />
          </g>
        </g>
      )}

      {/* ============ MEME 7: "HAPPY HAPPY HAPPY" CAT (Nhảy tưng tưng!) ============ */}
      {mood === 'happy' && (
        <g>
          <path d="M50 95 Q61 82 72 95" fill="none" stroke={PENCIL} strokeWidth="2.7" strokeLinecap="round" />
          <path d="M108 95 Q119 82 130 95" fill="none" stroke={PENCIL} strokeWidth="2.7" strokeLinecap="round" />

          <path d="M86.5 99 Q90 97.2 93.5 99 Q90 102.2 86.5 99 Z" fill={NOSE_PINK} stroke={PENCIL} strokeWidth="1.3" />
          <path d="M78 104 Q84 109.5 90 104 Q96 109.5 102 104" fill="none" stroke={PENCIL} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M83 107 C83 116 97 116 97 107 Z" fill={TONGUE_CORAL} stroke={PENCIL} strokeWidth="1.5" strokeLinejoin="round" />

          <path d="M147 64 L149.2 69.5 L154.8 71.8 L149.2 74 L147 79.5 L144.8 74 L139.2 71.8 L144.8 69.5 Z" fill="#F2C864" />
          <path d="M31 68 L32.8 71.8 L36.6 73.5 L32.8 75.2 L31 79 L29.2 75.2 L25.4 73.5 L29.2 71.8 Z" fill="#F2C864" />
        </g>
      )}

      {/* Thin delicate colored-pencil whiskers */}
      <g stroke={PENCIL} strokeWidth="1.25" strokeLinecap="round" opacity="0.65">
        <path d="M36 99 L19 95.5" />
        <path d="M35 105.5 L18 107.5" />
        <path d="M144 99 L161 95.5" />
        <path d="M145 105.5 L162 107.5" />
      </g>
    </g>
  );
};

/**
 * Painterly Hats harmonized with thin #6B4E38 pencil outlines & soft pastel washes
 */
const MemeCatHat: React.FC<{ hat: CatHatId }> = ({ hat }) => {
  if (hat === 'none') return null;

  return (
    <g stroke={PENCIL} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {hat === 'chef' && (
        <g transform="translate(90 50) rotate(-6) translate(-90 -50)">
          <path
            d="M64 46 C50 38 52 17 70 18 C76 6 104 6 110 18 C128 17 130 38 116 46 Z"
            fill="#FCF9F0"
          />
          <path d="M67 43 Q90 48 113 43 L111 55 Q90 59 69 55 Z" fill="#F6EBDA" />
          <path d="M78 24 Q80 34 82 41 M90 21 L90 41 M102 24 Q100 34 98 41" fill="none" stroke="#DECDB9" strokeWidth="1.4" />
        </g>
      )}

      {hat === 'leaf' && (
        <g>
          <path d="M90 53 Q89 37 92 26" fill="none" />
          <path d="M91 34 C77 21 65 29 74 39 C80 44 88 39 91 34 Z" fill="#A2CB7B" />
          <path d="M92 31 C106 18 118 26 109 37 C103 43 95 38 92 31 Z" fill="#B8DC91" />
        </g>
      )}

      {hat === 'nonla' && (
        <g>
          <path d="M40 56 L90 16 L140 56 Q90 64 40 56 Z" fill="#F2DA9C" />
          <path d="M54 54 L90 25 L126 54" fill="none" stroke="#D1AA62" strokeWidth="1.35" />
          <path d="M68 55 L90 36 L112 55" fill="none" stroke="#D1AA62" strokeWidth="1.25" />
          <path d="M64 58 Q90 68 116 58" fill="none" stroke="#DF7B81" strokeWidth="2" />
        </g>
      )}

      {hat === 'glasses' && (
        <g stroke="#B88744" strokeWidth="1.9">
          <circle cx="62" cy="92" r="14" fill="#FFFDF8" fillOpacity="0.18" />
          <circle cx="118" cy="92" r="14" fill="#FFFDF8" fillOpacity="0.18" />
          <path d="M76 92 Q90 86 104 92" fill="none" />
          <path d="M48 90 L38 86 M132 90 L142 86" />
        </g>
      )}

      {hat === 'headphones' && (
        <g>
          <path d="M36 90 C33 40 147 40 144 90" fill="none" stroke="#8AC0B3" strokeWidth="6" />
          <path d="M36 90 C33 40 147 40 144 90" fill="none" stroke={PENCIL} strokeWidth="1.65" />
          <rect x="28" y="78" width="13" height="24" rx="6.5" fill="#A9D7CB" />
          <rect x="139" y="78" width="13" height="24" rx="6.5" fill="#A9D7CB" />
        </g>
      )}

      {hat === 'frog' && (
        <g>
          <path d="M54 57 C62 34 118 34 126 57 Q90 62 54 57 Z" fill="#9EC97E" />
          <circle cx="72" cy="39" r="10" fill="#9EC97E" />
          <circle cx="108" cy="39" r="10" fill="#9EC97E" />
          <circle cx="72" cy="39" r="5.5" fill="#FCF9F0" strokeWidth="1.5" />
          <circle cx="108" cy="39" r="5.5" fill="#FCF9F0" strokeWidth="1.5" />
          <circle cx="70" cy="38" r="2.2" fill={EYE_COCOA} stroke="none" />
          <circle cx="110" cy="40" r="2.2" fill={EYE_COCOA} stroke="none" />
          <ellipse cx="68" cy="51" rx="4" ry="2.2" fill="#F2A4A8" stroke="none" />
          <ellipse cx="112" cy="51" rx="4" ry="2.2" fill="#F2A4A8" stroke="none" />
        </g>
      )}

      {hat === 'fishhat' && (
        <g transform="translate(90 42) rotate(-6) translate(-90 -42)">
          <path d="M56 43 C69 25 106 26 119 42 C106 56 69 56 56 43 Z" fill="#9AC5DF" />
          <path d="M117 42 L134 30 L131 54 Z" fill="#82B1CE" />
          <path d="M81 28 L90 18 L98 28" fill="#B2D6EC" />
          <circle cx="72" cy="40" r="4.5" fill="#FCF9F0" strokeWidth="1.5" />
          <circle cx="71" cy="40" r="1.9" fill={EYE_COCOA} stroke="none" />
        </g>
      )}

      {hat === 'crown' && (
        <g transform="translate(90 48) rotate(5) translate(-90 -48)">
          <path d="M66 53 L62 28 L79 40 L90 22 L101 40 L118 28 L114 53 Q90 57 66 53 Z" fill="#F6D574" />
          <circle cx="90" cy="43" r="4" fill="#E37C84" strokeWidth="1.35" />
          <circle cx="75" cy="45" r="2.3" fill="#8BBFD9" stroke="none" />
          <circle cx="105" cy="45" r="2.3" fill="#8BBFD9" stroke="none" />
        </g>
      )}
    </g>
  );
};

/**
 * Dynamic Expressive Paws & Cinnamon-Wood Soup Ladle (#BC8664) matching each of the 7 Cat Memes!
 */
const MemePawsAndProps: React.FC<{ mood: CatMood; pal: BreedPalette; breed: CatBreedId }> = ({
  mood,
  pal,
  breed,
}) => {
  const pawFill = breed === 'tuxedo' ? '#FBF6EA' : breed === 'siamese' ? '#7D5E4D' : pal.furMid;
  const ladleWood = '#BC8664';
  const ladleCup = '#C99672';

  // MEME 2: Crying Cat giving a BIG HILARIOUS THUMBS-UP 👍 with ladle resting outward to the left!
  if (mood === 'crying_thumb') {
    return (
      <g stroke={PENCIL} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        {/* Left paw holding wooden ladle leaning cleanly out to the left */}
        <path d="M47 148 L19 169" stroke={ladleWood} strokeWidth="4.6" />
        <path d="M47 148 L19 169" stroke={PENCIL} strokeWidth="1.5" />
        <ellipse cx="16" cy="172" rx="8.5" ry="6" fill={ladleCup} transform="rotate(-24 16 172)" />
        <ellipse cx="49" cy="147" rx="9.5" ry="7.8" fill={pawFill} />

        {/* Right Iconic Chibi Cat-Paw THUMBS UP 👍 */}
        <g transform="translate(124 128) rotate(-8)">
          <path d="M4 12 C2 1 11 -3 14 4 L15 12" fill={pawFill} />
          <rect x="2" y="11" width="21" height="19" rx="8.5" fill={pawFill} />
          <path d="M13 15 L22 15 M13 20 L22 20 M14 25 L21 25" strokeWidth="1.35" />
          <path d="M18 -2 L22 -6 M26 7 L31 6" stroke="#DFA448" strokeWidth="1.7" />
        </g>
      </g>
    );
  }

  // MEME 5: Screaming Angry Cat raising wooden ladle HIGH overhead ready to bonk!
  if (mood === 'scream') {
    return (
      <g stroke={PENCIL} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M50 138 C36 128 32 114 41 108 C48 104 54 114 55 126" fill={pawFill} />
        <g>
          <path d="M138 118 L158 68" stroke={ladleWood} strokeWidth="5" />
          <path d="M138 118 L158 68" stroke={PENCIL} strokeWidth="1.6" />
          <ellipse cx="160" cy="64" rx="10" ry="7.6" fill={ladleCup} transform="rotate(-18 160 64)" />
          <path d="M128 134 C140 124 148 114 143 106 C138 100 129 109 125 122" fill={pawFill} />
        </g>
      </g>
    );
  }

  // MEME 7: "Happy Happy Happy" Cat throwing BOTH paws up in the air!
  if (mood === 'happy') {
    return (
      <g stroke={PENCIL} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M49 138 C34 126 28 108 38 103 C46 99 54 112 56 126" fill={pawFill} />
        <g>
          <path d="M142 114 L158 84" stroke={ladleWood} strokeWidth="4.8" />
          <path d="M142 114 L158 84" stroke={PENCIL} strokeWidth="1.5" />
          <ellipse cx="160" cy="80" rx="8.8" ry="6.8" fill={ladleCup} transform="rotate(24 160 80)" />
          <path d="M131 138 C146 126 152 108 142 103 C134 99 126 112 124 126" fill={pawFill} />
        </g>
      </g>
    );
  }

  // MEME 3: "Huh?!" Cat frozen awkwardly with tiny paws up
  if (mood === 'huh') {
    return (
      <g stroke={PENCIL} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="48" cy="144" rx="9.5" ry="7.8" fill={pawFill} transform="rotate(-18 48 144)" />
        <g>
          <path d="M134 148 L154 114" stroke={ladleWood} strokeWidth="4.8" />
          <path d="M134 148 L154 114" stroke={PENCIL} strokeWidth="1.5" />
          <ellipse cx="156" cy="110" rx="8.8" ry="6.8" fill={ladleCup} transform="rotate(22 156 110)" />
          <ellipse cx="134" cy="144" rx="9.5" ry="7.8" fill={pawFill} transform="rotate(18 134 144)" />
        </g>
      </g>
    );
  }

  // MEME 6: Deadpan Cat slumped with zero energy
  if (mood === 'deadpan') {
    return (
      <g stroke={PENCIL} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M132 154 L148 186" stroke={ladleWood} strokeWidth="4.6" />
        <path d="M132 154 L148 186" stroke={PENCIL} strokeWidth="1.5" />
        <ellipse cx="150" cy="190" rx="8.2" ry="5.8" fill={ladleCup} />
        <ellipse cx="52" cy="152" rx="9.2" ry="7.2" fill={pawFill} />
        <ellipse cx="130" cy="152" rx="9.2" ry="7.2" fill={pawFill} />
      </g>
    );
  }

  // DEFAULT (Side-Eye & Smug): Iconic Sassy Hip-Hand + Pointing Wooden Soup Ladle!
  return (
    <g stroke={PENCIL} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M51 132 C34 136 33 155 49 158 C55 159 59 154 57 148" fill={pawFill} />
      <g>
        <path d="M139 138 L161 98" stroke={ladleWood} strokeWidth="4.8" />
        <path d="M139 138 L161 98" stroke={PENCIL} strokeWidth="1.55" />
        <ellipse cx="163" cy="94" rx="9.5" ry="7.2" fill={ladleCup} transform="rotate(26 163 94)" />
        <path d="M127 136 C137 138 148 134 147 125 C146 119 136 121 129 127" fill={pawFill} />
      </g>
    </g>
  );
};

export const CatSprite: React.FC<CatSpriteProps> = ({
  breed,
  hat = 'chef',
  mood = 'sideeye',
  boinging = false,
  showMoodBadge = false,
  showShadow = false,
  nightTint = false,
  className = 'w-28',
}) => {
  const uid = useId().replace(/:/g, '');
  const meta = getBreedMeta(breed);
  const pal = BREED_PALETTES[breed];
  const furGradId = `fur-${uid}`;
  const blushGradId = `blush-${uid}`;
  const pencilFilterId = `pencil-${uid}`;

  const animClass = boinging
    ? 'animate-cat-boing'
    : mood === 'happy'
      ? 'animate-cat-happy'
      : mood === 'scream'
        ? 'animate-cat-tremble'
        : 'animate-cat-breathe';

  const headTransform =
    mood === 'huh'
      ? 'rotate(7 90 112)'
      : mood === 'sideeye'
        ? 'rotate(-4 90 112)'
        : mood === 'crying_thumb'
          ? 'rotate(-3 90 112)'
          : mood === 'deadpan'
            ? 'translate(0 3)'
            : undefined;

  const badge = showMoodBadge ? MEME_MOOD_META[mood] : null;

  return (
    <div
      className={`relative inline-block aspect-[180/215] select-none ${className}`}
      aria-label={`${meta.nameVi} - ${MEME_MOOD_META[mood].labelVi}`}
    >
      {/* Soft watercolor ground contact shadow */}
      {showShadow && (
        <div
          className="absolute left-[18%] right-[18%] bottom-[2%] h-[10%] rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(105,79,43,0.3) 0%, rgba(105,79,43,0) 72%)',
          }}
        />
      )}

      <svg
        viewBox="0 0 180 215"
        className={`w-full h-full overflow-visible pointer-events-none ${
          nightTint ? 'brightness-[0.9] saturate-[0.92] contrast-[0.96]' : ''
        }`}
      >
        <defs>
          {/* Subtle hand-drawn colored-pencil edge wobble filter */}
          <filter id={pencilFilterId} x="-8%" y="-8%" width="116%" height="116%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.065"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="1.15"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          {/* Soft dreamy watercolor fur gradient */}
          <linearGradient id={furGradId} x1="18%" y1="6%" x2="86%" y2="95%">
            <stop offset="0%" stopColor={pal.furTop} />
            <stop offset="58%" stopColor={pal.furMid} />
            <stop offset="100%" stopColor={pal.furShadow} />
          </linearGradient>

          {/* Soft diffused watercolor cheek blush */}
          <radialGradient id={blushGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F4AE9B" stopOpacity="0.68" />
            <stop offset="65%" stopColor="#F4AE9B" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#F4AE9B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g className={animClass} filter={`url(#${pencilFilterId})`}>
          {/* Expressive Curling Fluffy Tail */}
          <path
            d="M52 175 C24 182 12 158 22 142 C28 133 38 139 34 148 C30 157 38 166 53 163"
            fill={breed === 'siamese' ? pal.stripe : `url(#${furGradId})`}
            stroke={PENCIL}
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {breed === 'cheese' && (
            <path
              d="M22 150 L31 153 M28 164 L35 161"
              stroke={pal.stripe}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}

          {/* Chubby Squishy Pear-Mochi Body */}
          <path
            d="M48 148 C48 112 62 104 90 104 C118 104 132 112 132 148 C132 182 118 194 90 194 C62 194 48 182 48 148 Z"
            fill={`url(#${furGradId})`}
            stroke={PENCIL}
            strokeWidth="1.75"
            strokeLinejoin="round"
          />

          {/* Soft organic watercolor pigment pooling near bottom & sides */}
          <ellipse cx="64" cy="172" rx="14" ry="18" fill={pal.washPatch} opacity="0.35" />
          <ellipse cx="116" cy="172" rx="14" ry="18" fill={pal.washPatch} opacity="0.35" />

          {/* Cream Tummy */}
          <ellipse cx="90" cy="156" rx="28" ry="26" fill={pal.belly} />

          {/* Calico body patch */}
          {breed === 'calico' && (
            <path
              d="M51 142 C62 136 66 154 55 168 C48 162 48 150 51 142 Z"
              fill="#DF9B63"
              opacity="0.82"
            />
          )}

          {/* Little Stubby Feet */}
          <ellipse
            cx="68"
            cy="194"
            rx="13"
            ry="7.5"
            fill={breed === 'tuxedo' ? '#FBF6EA' : breed === 'siamese' ? pal.stripe : pal.furMid}
            stroke={PENCIL}
            strokeWidth="1.7"
          />
          <ellipse
            cx="112"
            cy="194"
            rx="13"
            ry="7.5"
            fill={breed === 'tuxedo' ? '#FBF6EA' : breed === 'siamese' ? pal.stripe : pal.furMid}
            stroke={PENCIL}
            strokeWidth="1.7"
          />

          {/* Cute Cozy Cream Linen Apron (#F9F1DE) with Watercolor Fold Shading & Carrot Pocket */}
          <g stroke={PENCIL} strokeWidth="1.55" strokeLinejoin="round">
            <path d="M51 142 Q90 149 129 142" fill="none" strokeWidth="2.1" />
            <path d="M62 144 L118 144 L123 181 Q90 189 57 181 Z" fill="#F9F1DE" />
            {/* Soft watercolor bottom fold shadow on apron */}
            <path d="M61 174 Q90 183 119 174 L122 180 Q90 188 58 180 Z" fill="#EADBC2" stroke="none" opacity="0.7" />
            {/* Tiny peeking carrot inside pocket */}
            <path d="M90 156 L101 163 L93 171 L86 164 Z" fill="#EA9456" strokeWidth="1.3" />
            <path d="M97 159 L102 153 M99 161 L105 157" stroke="#79A75E" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M75 161 L105 161 C105 176 75 176 75 161 Z" fill="#F3E5CB" strokeWidth="1.4" />
          </g>

          {/* Expressive Head Group (tilts dynamically per meme!) */}
          <g transform={headTransform}>
            {/* Left Ear */}
            <path
              d="M46 74 L41 39 L71 55 Z"
              fill={breed === 'siamese' || breed === 'calico' ? pal.stripe : `url(#${furGradId})`}
              stroke={PENCIL}
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <path d="M49 67 L46 47 L63 57 Z" fill={pal.earInner} />

            {/* Right Ear (adorably flopped when 'huh'!) */}
            {mood === 'huh' ? (
              <path
                d="M112 56 C128 45 144 54 139 73 C131 76 121 71 112 56 Z"
                fill={
                  breed === 'siamese'
                    ? pal.stripe
                    : breed === 'calico'
                      ? '#6D5447'
                      : `url(#${furGradId})`
                }
                stroke={PENCIL}
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
            ) : (
              <g>
                <path
                  d="M134 74 L139 39 L109 55 Z"
                  fill={
                    breed === 'siamese'
                      ? pal.stripe
                      : breed === 'calico'
                        ? '#6D5447'
                        : `url(#${furGradId})`
                  }
                  stroke={PENCIL}
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
                <path d="M131 67 L134 47 L117 57 Z" fill={pal.earInner} />
              </g>
            )}

            {/* Wide Squishy Mochi Cat Head */}
            <path
              d="M36 96 C36 60 56 50 90 50 C124 50 144 60 144 96 C144 120 125 130 90 130 C55 130 36 120 36 96 Z"
              fill={`url(#${furGradId})`}
              stroke={PENCIL}
              strokeWidth="1.75"
              strokeLinejoin="round"
            />

            {/* Soft watercolor puddle shading on cheeks & crown */}
            <ellipse cx="90" cy="64" rx="34" ry="11" fill={pal.furTop} opacity="0.45" />
            <ellipse cx="52" cy="112" rx="13" ry="9" fill={pal.washPatch} opacity="0.28" />
            <ellipse cx="128" cy="112" rx="13" ry="9" fill={pal.washPatch} opacity="0.28" />

            {/* Breed-specific watercolor head markings */}
            {breed === 'cheese' && (
              <g stroke={pal.stripe} strokeWidth="2.8" strokeLinecap="round" opacity="0.82">
                <path d="M90 52 L90 64" />
                <path d="M78 54 L81 65" />
                <path d="M102 54 L99 65" />
                <path d="M40 88 L49 91 M39 97 L48 97" strokeWidth="2.2" />
                <path d="M140 88 L131 91 M141 97 L132 97" strokeWidth="2.2" />
              </g>
            )}

            {breed === 'calico' && (
              <g>
                <path
                  d="M42 71 C55 53 74 56 68 74 C60 81 44 80 42 71 Z"
                  fill="#DF9B63"
                  opacity="0.82"
                />
                <path
                  d="M108 57 C126 55 140 68 136 81 C124 80 114 70 108 57 Z"
                  fill="#6D5447"
                  opacity="0.82"
                />
              </g>
            )}

            {breed === 'tuxedo' && (
              <path
                d="M62 100 Q90 83 118 100 Q116 127 90 128 Q64 127 62 100 Z"
                fill="#FBF6EA"
              />
            )}

            {breed === 'siamese' && (
              <ellipse cx="90" cy="98" rx="32" ry="22" fill="#7D5E4D" opacity="0.46" />
            )}

            {/* Iconic Cat Meme Facial Expression! */}
            <MemeFace mood={mood} breed={breed} pal={pal} blushGradId={blushGradId} />

            {/* Painterly Hat Overlay moves with the tilted head */}
            <MemeCatHat hat={hat} />
          </g>

          {/* Expressive Meme Paws & Cinnamon-Wood Ladle */}
          <MemePawsAndProps mood={mood} pal={pal} breed={breed} />
        </g>
      </svg>

      {/* Compact Parchment Meme Emote Bubble floating cleanly above the hat */}
      {badge && (
        <span className="absolute -top-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#FAF2DF]/95 border border-[#CBB087] shadow-xs text-[9.5px] font-black text-[#6B4E38] whitespace-nowrap pointer-events-none animate-mood-bob">
          {badge.emoji} {badge.labelVi}
        </span>
      )}
    </div>
  );
};

/**
 * Compact circular avatar of the learner's watercolor meme cat
 */
export const CatMiniAvatar: React.FC<{
  breed: CatBreedId;
  hat?: CatHatId;
  mood?: CatMood;
  size?: 'sm' | 'md';
}> = ({ breed, hat = 'chef', mood = 'sideeye', size = 'sm' }) => {
  const dim = size === 'sm' ? 'w-11 h-11' : 'w-13 h-13';
  return (
    <div
      className={`${dim} rounded-2xl bg-[#F4E7CC] border-2 border-[#D4B88E] flex items-center justify-center overflow-hidden shrink-0 shadow-xs`}
    >
      <CatSprite breed={breed} hat={hat} mood={mood} className="w-12 translate-y-1.5" />
    </div>
  );
};
