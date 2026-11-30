import type { ActiveTab, CatBreedId, CatHatId, CatSassLevel, DailyActivityLog } from '../types';

export interface CatBreedMeta {
  id: CatBreedId;
  nameVi: string;
  taglineVi: string;
  priceFish: number;
  bodyColor: string;
  bellyColor: string;
  earInnerColor: string;
  accentColor: string;
  patchStyle: 'tabby' | 'calico' | 'tuxedo' | 'siamese' | 'solid' | 'cream';
}

export interface CatHatMeta {
  id: CatHatId;
  nameVi: string;
  emoji: string;
  priceFish: number;
  descVi: string;
}

export interface DailyQuestDef {
  id: string;
  titleVi: string;
  emoji: string;
  rewardFish: number;
  target: number;
  tab: ActiveTab;
  subAction?: string;
  getProgress: (activity: DailyActivityLog, todayXP: number, dailyGoalXP: number) => number;
}

export const DEFAULT_CAT_NAME = 'Mèo Ngáo';

export const CAT_BREEDS: CatBreedMeta[] = [
  {
    id: 'cheese',
    nameVi: 'Mèo Cam Ngáo',
    taglineVi: 'Chống nạnh liếc xéo láo toét, chọt là đổi mặt tai cụp siêu ngáo!',
    priceFish: 0,
    bodyColor: '#F6C284',
    bellyColor: '#FFF7E8',
    earInnerColor: '#F3A8A8',
    accentColor: '#D67F3C',
    patchStyle: 'tabby',
  },
  {
    id: 'calico',
    nameVi: 'Mèo Tam Thể',
    taglineVi: 'Đỏng đảnh khó chiều, hay liếc xéo người lười',
    priceFish: 35,
    bodyColor: '#FFFBF2',
    bellyColor: '#FFFFFF',
    earInnerColor: '#F5B5B8',
    accentColor: '#D98541',
    patchStyle: 'calico',
  },
  {
    id: 'tuxedo',
    nameVi: 'Mèo Tuxedo',
    taglineVi: 'Mặc vest đi thái hành, chuẩn phong thái IELTS 8.0',
    priceFish: 45,
    bodyColor: '#4E4643',
    bellyColor: '#FFFDF8',
    earInnerColor: '#E8A5A8',
    accentColor: '#36302E',
    patchStyle: 'tuxedo',
  },
  {
    id: 'siamese',
    nameVi: 'Mèo Xiêm Cháy',
    taglineVi: 'Mặt hơi khét do đứng canh nồi súp quá gần',
    priceFish: 55,
    bodyColor: '#F1E2CA',
    bellyColor: '#FBF4E7',
    earInnerColor: '#C59A8B',
    accentColor: '#6D4F40',
    patchStyle: 'siamese',
  },
  {
    id: 'russian',
    nameVi: 'Mèo Xám Quạu',
    taglineVi: 'Quạu từ trong trứng nhưng thương sen lắm',
    priceFish: 65,
    bodyColor: '#A9B5C2',
    bellyColor: '#E3E9F0',
    earInnerColor: '#E5B2B8',
    accentColor: '#7A8897',
    patchStyle: 'solid',
  },
  {
    id: 'white',
    nameVi: 'Mèo Bông Kem',
    taglineVi: 'Trắng muốt ngây thơ như tờ giấy chưa làm bài tập',
    priceFish: 80,
    bodyColor: '#FFFDF9',
    bellyColor: '#FFF5DF',
    earInnerColor: '#F7B4BC',
    accentColor: '#EEDCC1',
    patchStyle: 'cream',
  },
];

export const CAT_HATS: CatHatMeta[] = [
  {
    id: 'chef',
    nameVi: 'Mũ Đầu Bếp',
    emoji: '👨‍🍳',
    priceFish: 0,
    descVi: 'Chuẩn bếp trưởng rừng súp',
  },
  {
    id: 'none',
    nameVi: 'Để đầu trần',
    emoji: '🐱',
    priceFish: 0,
    descVi: 'Khoe cặp tai dựng ngáo ngơ',
  },
  {
    id: 'leaf',
    nameVi: 'Lá Mầm Non',
    emoji: '🌱',
    priceFish: 20,
    descVi: 'Học tiếng Anh nảy mầm trí tuệ',
  },
  {
    id: 'glasses',
    nameVi: 'Kính Mọt Sách',
    emoji: '🤓',
    priceFish: 30,
    descVi: 'Đeo vô nhìn uy tín tăng 200%',
  },
  {
    id: 'nonla',
    nameVi: 'Nón Lá Việt',
    emoji: '👒',
    priceFish: 35,
    descVi: 'Đậm chất sen Việt cày tiếng Anh',
  },
  {
    id: 'headphones',
    nameVi: 'Tai Nghe Chill',
    emoji: '🎧',
    priceFish: 45,
    descVi: 'Vừa nấu súp vừa nghe phát âm',
  },
  {
    id: 'frog',
    nameVi: 'Mũ Ếch Ngáo',
    emoji: '🐸',
    priceFish: 50,
    descVi: 'Hai con mắt lác nhân đôi độ bựa',
  },
  {
    id: 'fishhat',
    nameVi: 'Cá Đội Đầu',
    emoji: '🐟',
    priceFish: 60,
    descVi: 'Đội nguyên con cá cho khỏi quên ăn',
  },
  {
    id: 'crown',
    nameVi: 'Vương Miện Boss',
    emoji: '👑',
    priceFish: 90,
    descVi: 'Khẳng định quyền lực Hoàng Thượng',
  },
];

export const SASS_LEVEL_META: {
  id: CatSassLevel;
  labelVi: string;
  emoji: string;
  descVi: string;
}[] = [
  {
    id: 'gentle',
    labelVi: 'Dịu dàng',
    emoji: '😇',
    descVi: 'Nhắc nhẹ nhàng, cổ vũ đáng yêu không quạu',
  },
  {
    id: 'sassy',
    labelVi: 'Cà khịa nhẹ',
    emoji: '😼',
    descVi: 'Cạnh khoé duyên dáng, vừa khen vừa khịa (Mặc định)',
  },
  {
    id: 'savage',
    labelVi: 'Hoàng thượng cục súc',
    emoji: '🔥',
    descVi: 'Xéo sắc tới bến, vả tỉnh cơn lười ngay lập tức',
  },
];

export const DAILY_QUESTS: DailyQuestDef[] = [
  {
    id: 'q-grammar',
    titleVi: 'Đọc 1 bài Ngữ pháp',
    emoji: '🥕',
    rewardFish: 15,
    target: 1,
    tab: 'grammar',
    getProgress: (a) => Math.min(1, a.grammarRead),
  },
  {
    id: 'q-vocab',
    titleVi: 'Ôn 3 thẻ hoặc lưu từ mới',
    emoji: '🐟',
    rewardFish: 15,
    target: 3,
    tab: 'vocab',
    subAction: 'flashcards',
    getProgress: (a) => Math.min(3, a.flashcardsReviewed + a.wordsAdded),
  },
  {
    id: 'q-practice',
    titleVi: 'Nói 1 lượt hoặc chấm viết',
    emoji: '🔥',
    rewardFish: 20,
    target: 1,
    tab: 'speaking',
    getProgress: (a) => Math.min(1, a.speakingTurns + a.essaysReviewed),
  },
  {
    id: 'q-soup-goal',
    titleVi: 'Nấu đầy nồi súp hôm nay',
    emoji: '🍲',
    rewardFish: 35,
    target: 1,
    tab: 'home',
    getProgress: (_a, todayXP, dailyGoalXP) => (todayXP >= dailyGoalXP ? 1 : 0),
  },
];

export function getBreedMeta(id: CatBreedId): CatBreedMeta {
  return CAT_BREEDS.find((b) => b.id === id) ?? CAT_BREEDS[0];
}

export function getHatMeta(id: CatHatId): CatHatMeta {
  return CAT_HATS.find((h) => h.id === id) ?? CAT_HATS[0];
}
