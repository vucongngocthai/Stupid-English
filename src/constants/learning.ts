import type { CEFRLevel, SpeakingScenario, VocabCard, WritingMode } from '../types';

export interface ModelOption {
  id: string;
  label: string;
  description: string;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  {
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash (Mặc định · Khuyên dùng)',
    description: 'Nhanh, thông minh vượt trội, chấm phát âm audio chuẩn xác',
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite (Tiết kiệm Quota)',
    description: 'Siêu nhẹ, tốc độ tức thì, tối ưu lượt gọi miễn phí',
  },
  {
    id: 'gemini-3-flash',
    label: 'Gemini 3 Flash',
    description: 'Ổn định, cân bằng tốc độ và độ chính xác',
  },
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    description: 'Thế hệ mới, phản hồi nhanh cho hội thoại và bài tập',
  },
  {
    id: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash (Bản cũ)',
    description: 'Dành cho các API Key cũ vẫn hỗ trợ dòng 2.5',
  },
];

export const CEFR_LEVELS: {
  code: CEFRLevel;
  nameVi: string;
  tagline: string;
  canDoVi: string;
  sampleSentenceEn: string;
  sampleSentenceVi: string;
  color: string;
  badgeBg: string;
  guidanceEn: string;
}[] = [
  {
    code: 'A1',
    nameVi: 'Sơ cấp (Mất gốc)',
    tagline: 'Giới thiệu bản thân, câu ngắn đơn giản',
    canDoVi: 'Mới bắt đầu hoặc quên gần hết, cần câu cực ngắn và từ vựng thông dụng nhất.',
    sampleSentenceEn: 'Hi! My name is Lan. I like coffee and music.',
    sampleSentenceVi: 'Chào! Tên mình là Lan. Mình thích cà phê và âm nhạc.',
    color: 'text-emerald-700',
    badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    guidanceEn:
      'CEFR A1 Beginner: Use very simple, high-frequency everyday words, short sentences (5-10 words), present simple/continuous tenses. Be extra encouraging and clear.',
  },
  {
    code: 'A2',
    nameVi: 'Tiền trung cấp',
    tagline: 'Mua sắm, du lịch, kể chuyện hàng ngày',
    canDoVi: 'Hiểu được câu giao tiếp quen thuộc, bắt đầu ghép câu quá khứ và tương lai đơn giản.',
    sampleSentenceEn: 'Yesterday I went to a cozy cafe near my house and ordered an iced latte.',
    sampleSentenceVi: 'Hôm qua mình ghé một quán cà phê ấm cúng gần nhà và gọi một ly latte đá.',
    color: 'text-teal-700',
    badgeBg: 'bg-teal-100 text-teal-800 border-teal-300',
    guidanceEn:
      'CEFR A2 Elementary: Use clear everyday vocabulary, simple compound sentences (and, but, because), past/future basics. Avoid heavy idioms.',
  },
  {
    code: 'B1',
    nameVi: 'Trung cấp',
    tagline: 'Tự tin trao đổi công việc, cuộc sống',
    canDoVi: 'Đọc hiểu báo chí/video cơ bản, tự diễn đạt quan điểm nhưng đôi khi còn bí từ hoặc dịch từng chữ.',
    sampleSentenceEn: 'Even though remote work saves commuting time, I still miss chatting with coworkers.',
    sampleSentenceVi: 'Dù làm việc từ xa tiết kiệm thời gian đi lại, mình vẫn nhớ những lúc trò chuyện với đồng nghiệp.',
    color: 'text-sky-700',
    badgeBg: 'bg-sky-100 text-sky-800 border-sky-300',
    guidanceEn:
      'CEFR B1 Intermediate: Use natural conversational English, common phrasal verbs, clear connected paragraphs, and practical workplace/daily expressions.',
  },
  {
    code: 'B2',
    nameVi: 'Trung cao cấp',
    tagline: 'Thảo luận sâu, IELTS 6.0–6.5+',
    canDoVi: 'Giao tiếp trôi chảy hầu hết chủ đề, muốn nâng cấp collocation tự nhiên và viết mạch lạc hơn.',
    sampleSentenceEn: 'Consistent exposure to authentic English tends to outweigh rote memorization in the long run.',
    sampleSentenceVi: 'Tiếp xúc đều đặn với tiếng Anh thực tế thường hiệu quả hơn học vẹt về lâu dài.',
    color: 'text-blue-700',
    badgeBg: 'bg-blue-100 text-blue-800 border-blue-300',
    guidanceEn:
      'CEFR B2 Upper-Intermediate: Use varied sentence structures, natural collocations, subtle opinions, idioms in moderation, and IELTS Band 6.5-7.0 lexical range.',
  },
  {
    code: 'C1',
    nameVi: 'Cao cấp',
    tagline: 'Diễn đạt linh hoạt, học thuật, IELTS 7.5+',
    canDoVi: 'Dùng tiếng Anh tự tin trong công việc/học thuật, muốn trau chuốt sắc thái tinh tế và ngữ điệu.',
    sampleSentenceEn: 'Had policymakers anticipated the shift sooner, the transition would have been far less disruptive.',
    sampleSentenceVi: 'Giá như nhà hoạch định dự đoán sự dịch chuyển sớm hơn, quá trình chuyển đổi đã ít xáo trộn hơn nhiều.',
    color: 'text-violet-700',
    badgeBg: 'bg-violet-100 text-violet-800 border-violet-300',
    guidanceEn:
      'CEFR C1 Advanced: Use sophisticated vocabulary, nuanced collocations, natural discourse markers, idiomatic fluency, and precise register.',
  },
  {
    code: 'C2',
    nameVi: 'Thành thạo',
    tagline: 'Tự nhiên như người bản xứ (IELTS 8.5+)',
    canDoVi: 'Hiểu trọn sắc thái ẩn ý, hài hước và văn phong chuyên sâu; muốn thử thách bản thân ở đỉnh cao.',
    sampleSentenceEn: 'Rarely does a seemingly trivial habit yield such compounding returns in linguistic intuition.',
    sampleSentenceVi: 'Hiếm có thói quen tưởng chừng nhỏ nhặt nào lại mang đến hiệu quả cộng hưởng lớn đến vậy cho trực giác ngôn ngữ.',
    color: 'text-amber-700',
    badgeBg: 'bg-amber-100 text-amber-800 border-amber-300',
    guidanceEn:
      'CEFR C2 Mastery: Use native-level nuance, subtle humor or rhetorical polish, advanced academic/idiomatic precision, and challenge the learner constructively.',
  },
];

export const SPEAKING_SCENARIOS: SpeakingScenario[] = [
  {
    id: 'coffee-shop',
    titleVi: 'Gọi đồ uống',
    subtitleVi: 'Đặt cà phê, chọn đá/đường & thanh toán',
    emoji: '☕',
    roleAi: 'a friendly barista at a cozy specialty coffee shop in Melbourne',
    contextEn:
      'The user walks in to order a drink and maybe a pastry. Keep it warm, realistic, and ask natural follow-up questions (size, milk option, dine-in or takeaway).',
    color: 'amber',
  },
  {
    id: 'job-interview',
    titleVi: 'Phỏng vấn xin việc',
    subtitleVi: 'Giới thiệu bản thân, điểm mạnh & kinh nghiệm',
    emoji: '💼',
    roleAi: 'a professional yet welcoming hiring manager interviewing the candidate',
    contextEn:
      'Conduct a realistic job interview one question at a time. React authentically to the user answers and probe gently with follow-up questions.',
    color: 'sky',
  },
  {
    id: 'ielts-speaking',
    titleVi: 'Thi IELTS Speaking',
    subtitleVi: 'Luyện Part 1, 2, 3 chuẩn giám khảo',
    emoji: '🎓',
    roleAi: 'a certified IELTS Speaking examiner conducting a realistic mock interview',
    contextEn:
      'Ask structured IELTS Speaking questions one at a time, starting with Part 1 warm-up and naturally progressing to deeper follow-ups.',
    color: 'violet',
  },
  {
    id: 'free-talk',
    titleVi: 'Trò chuyện tự do',
    subtitleVi: 'Tám chuyện hằng ngày, sở thích & cuộc sống',
    emoji: '💬',
    roleAi: 'a cheerful native English speaking friend catching up over chat',
    contextEn:
      'Have an engaging, natural everyday conversation about hobbies, daily life, weekend plans, movies, or whatever the user brings up.',
    color: 'emerald',
  },
  {
    id: 'travel-airport',
    titleVi: 'Du lịch & Sân bay',
    subtitleVi: 'Check-in, hải quan, hỏi đường & đặt phòng',
    emoji: '✈️',
    roleAi: 'a helpful airport check-in agent and travel concierge',
    contextEn:
      'Roleplay checking in for an international flight, seat preferences, baggage, or navigating a new city.',
    color: 'rose',
  },
];

export const WRITING_MODES: {
  id: WritingMode;
  labelVi: string;
  descVi: string;
  emoji: string;
  placeholder: string;
}[] = [
  {
    id: 'casual',
    labelVi: 'Giao tiếp',
    descVi: 'Email, tin nhắn, nhật ký hằng ngày tự nhiên',
    emoji: '💬',
    placeholder:
      'Ví dụ: Today I went to a new cafe near my office. The coffee was very delicious and the staff was friendly...',
  },
  {
    id: 'ielts',
    labelVi: 'IELTS',
    descVi: 'Chấm chuẩn Band 0–9 (Task, Coherence, Lexical, Grammar)',
    emoji: '🎯',
    placeholder:
      'Ví dụ: In recent years, remote working has become increasingly popular among young professionals...',
  },
  {
    id: 'academic',
    labelVi: 'Học thuật',
    descVi: 'Bài luận đại học, báo cáo chuyên ngành trang trọng',
    emoji: '📚',
    placeholder:
      'Ví dụ: Artificial intelligence plays a transformative role in modern education by personalizing learning paths...',
  },
];

export const STARTER_VOCAB: VocabCard[] = [
  {
    id: 'starter-1',
    word: 'break the ice',
    partOfSpeech: 'idiom',
    ipa: '/breɪk ði aɪs/',
    meaningVi: 'phá vỡ bầu không khí ngại ngùng ban đầu',
    exampleEn: 'He told a quick joke to break the ice before the interview began.',
    exampleVi: 'Anh ấy kể một câu chuyện cười ngắn để làm dịu bầu không khí trước khi buổi phỏng vấn bắt đầu.',
    level: 'B1',
    source: 'starter',
    createdAt: Date.now() - 86400000 * 2,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    nextReviewAt: Date.now() - 1000,
  },
  {
    id: 'starter-2',
    word: 'consistent',
    partOfSpeech: 'adjective',
    ipa: '/kənˈsɪs.tənt/',
    meaningVi: 'kiên định, đều đặn, nhất quán',
    exampleEn: 'Practicing for fifteen minutes a day is more effective if you stay consistent.',
    exampleVi: 'Luyện tập 15 phút mỗi ngày sẽ hiệu quả hơn nhiều nếu bạn giữ được sự đều đặn.',
    level: 'B1',
    source: 'starter',
    createdAt: Date.now() - 86400000,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    nextReviewAt: Date.now() - 1000,
  },
  {
    id: 'starter-3',
    word: 'articulate',
    partOfSpeech: 'verb / adj',
    ipa: '/ɑːrˈtɪk.jə.leɪt/',
    meaningVi: 'diễn đạt rõ ràng, mạch lạc',
    exampleEn: 'She was able to articulate her ideas clearly during the presentation.',
    exampleVi: 'Cô ấy đã có thể diễn đạt ý tưởng của mình một cách rõ ràng trong buổi thuyết trình.',
    level: 'B2',
    source: 'starter',
    createdAt: Date.now() - 43200000,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    nextReviewAt: Date.now() - 1000,
  },
];

export function getLevelMeta(level: CEFRLevel) {
  return CEFR_LEVELS.find((l) => l.code === level) ?? CEFR_LEVELS[2];
}
