import type { GrammarTopic } from '../types';

export const GRAMMAR_TOPICS: GrammarTopic[] = [
  // ================= A1 =================
  {
    id: 'a1-to-be',
    level: 'A1',
    titleVi: 'Động từ To Be (am / is / are)',
    titleEn: 'Verb "To Be"',
    emoji: '🌱',
    summaryVi: 'Nền tảng giới thiệu bản thân, nghề nghiệp, cảm xúc và trạng thái.',
    formula: {
      positive: 'I am · He/She/It is · You/We/They are + Danh từ / Tính từ',
      negative: 'S + am / is / are + not (isn’t / aren’t)',
      question: 'Am / Is / Are + S + ...?',
    },
    whenToUseVi: [
      'Giới thiệu tên, tuổi, quốc tịch, nghề nghiệp.',
      'Mô tả tính chất, cảm xúc (mệt, vui, đẹp, bận) và vị trí.',
    ],
    memoryTipVi: 'Cứ nhớ: "I" đi với "am", số ít đi với "is", số nhiều & "you" đi với "are". Đừng bao giờ bỏ quên To Be trước tính từ!',
    commonMistake: {
      wrong: 'I very tired today. / She is work here.',
      right: 'I am very tired today. / She works here.',
      whyVi: 'Tiếng Việt nói "Tôi rất mệt" không có "là", nhưng tiếng Anh BẮT BUỘC có "am/is/are" trước tính từ; và KHÔNG ghép "is" với động từ nguyên mẫu.',
    },
    examples: [
      { en: 'I am a software engineer from Vietnam.', vi: 'Mình là kỹ sư phần mềm đến từ Việt Nam.' },
      { en: 'Are you ready for the coffee break?', vi: 'Bạn đã sẵn sàng nghỉ uống cà phê chưa?' },
      { en: 'This app isn’t boring at all!', vi: 'Ứng dụng này không hề nhàm chán chút nào!' },
    ],
  },
  {
    id: 'a1-present-simple',
    level: 'A1',
    titleVi: 'Thì Hiện tại đơn',
    titleEn: 'Present Simple',
    emoji: '☀️',
    summaryVi: 'Diễn tả thói quen hằng ngày, sự thật hiển nhiên và lịch trình cố định.',
    formula: {
      positive: 'I/You/We/They + V · He/She/It + V-s/es',
      negative: 'S + don’t / doesn’t + V (nguyên mẫu)',
      question: 'Do / Does + S + V (nguyên mẫu)?',
    },
    whenToUseVi: [
      'Thói quen lặp đi lặp lại (every day, usually, always, sometimes).',
      'Sự thật hiển nhiên, sở thích (like, love, hate).',
    ],
    memoryTipVi: 'Có "does / doesn’t" gánh hộ rồi thì động từ phía sau phải về nguyên mẫu (KHÔNG thêm -s nữa!).',
    commonMistake: {
      wrong: 'He doesn’t likes spicy food.',
      right: 'He doesn’t like spicy food.',
      whyVi: 'Trợ động từ "doesn’t" đã chia ngôi thứ 3 số ít rồi, nên "like" giữ nguyên mẫu.',
    },
    examples: [
      { en: 'I drink iced milk coffee every morning.', vi: 'Sáng nào mình cũng uống cà phê sữa đá.' },
      { en: 'She speaks English very clearly.', vi: 'Cô ấy nói tiếng Anh rất rõ ràng.' },
      { en: 'Do you practice speaking every day?', vi: 'Bạn có luyện nói mỗi ngày không?' },
    ],
  },
  {
    id: 'a1-articles-prepositions',
    level: 'A1',
    titleVi: 'Mạo từ a/an/the & Giới từ in/on/at',
    titleEn: 'Articles & Prepositions of Time/Place',
    emoji: '📍',
    summaryVi: 'Hai thứ nhỏ xíu nhưng giúp câu nói nghe tự nhiên hơn hẳn ngay từ ngày đầu.',
    formula: {
      positive: 'a + phụ âm · an + âm nguyên âm (u,e,o,a,i) · the + đã xác định',
      negative: 'Không dùng a/an với danh từ số nhiều hoặc không đếm được (water, money)',
      question: 'in (tháng/năm/không gian kín) · on (thứ/ngày/bề mặt) · at (giờ/điểm cụ thể)',
    },
    whenToUseVi: [
      'Dùng "a/an" khi nhắc lần đầu; dùng "the" khi cả hai người đều biết đang nói cái nào.',
      'Mẹo tam giác ngược: IN (rộng nhất: năm, tháng, thành phố) → ON (ngày, thứ, đường) → AT (nhỏ nhất: giờ giấc, địa chỉ).',
    ],
    memoryTipVi: 'An hour (chữ h câm, đọc là /aʊər/), nhưng a university (đọc là /juː/, âm phụ âm /j/) — xét theo ÂM ĐỌC chứ không chỉ mặt chữ!',
    commonMistake: {
      wrong: 'See you on 7 PM in Monday.',
      right: 'See you at 7 PM on Monday.',
      whyVi: 'Giờ cụ thể luôn đi với "at", còn thứ trong tuần luôn đi với "on".',
    },
    examples: [
      { en: 'I bought a sandwich. The sandwich was delicious.', vi: 'Mình mua một cái bánh mì. Cái bánh đó ngon lắm.' },
      { en: 'Our meeting starts at 9 AM on Friday.', vi: 'Cuộc họp của tụi mình bắt đầu lúc 9 giờ sáng thứ Sáu.' },
      { en: 'She lives in Ho Chi Minh City.', vi: 'Cô ấy sống ở Thành phố Hồ Chí Minh.' },
    ],
  },

  // ================= A2 =================
  {
    id: 'a2-past-simple',
    level: 'A2',
    titleVi: 'Thì Quá khứ đơn',
    titleEn: 'Past Simple',
    emoji: '⏪',
    summaryVi: 'Kể lại những chuyện đã xảy ra và kết thúc hẳn trong quá khứ.',
    formula: {
      positive: 'S + V-ed / V2 (cột 2 bất quy tắc)',
      negative: 'S + didn’t + V (nguyên mẫu)',
      question: 'Did + S + V (nguyên mẫu)?',
    },
    whenToUseVi: [
      'Hành động đã chấm dứt với mốc thời gian cụ thể: yesterday, last night, 2 days ago, in 2024.',
      'Kể chuỗi sự kiện liên tiếp trong một câu chuyện.',
    ],
    memoryTipVi: 'Hễ đã có "did / didn’t" thì động từ quay về nguyên mẫu ngay lập tức (didn’t go, KHÔNG phải didn’t went!).',
    commonMistake: {
      wrong: 'Did you went to the gym yesterday?',
      right: 'Did you go to the gym yesterday?',
      whyVi: 'Đã mượn trợ động từ quá khứ "Did" thì động từ chính "go" phải giữ nguyên mẫu.',
    },
    examples: [
      { en: 'We watched a great movie last night.', vi: 'Tối qua tụi mình đã xem một bộ phim rất hay.' },
      { en: 'I didn’t sleep well because of the rain.', vi: 'Mình ngủ không ngon vì trời mưa.' },
      { en: 'Where did you buy those sneakers?', vi: 'Bạn mua đôi giày thể thao đó ở đâu vậy?' },
    ],
  },
  {
    id: 'a2-present-continuous',
    level: 'A2',
    titleVi: 'Hiện tại tiếp diễn vs Hiện tại đơn',
    titleEn: 'Present Continuous vs Simple',
    emoji: '⚡',
    summaryVi: 'Phân biệt việc đang diễn ra ngay lúc nói với thói quen hằng ngày.',
    formula: {
      positive: 'S + am / is / are + V-ing',
      negative: 'S + am / is / are + not + V-ing',
      question: 'Am / Is / Are + S + V-ing?',
    },
    whenToUseVi: [
      'Việc đang xảy ra ngay bây giờ (now, right now, at the moment) hoặc kế hoạch chắc chắn sắp tới.',
      'Không dùng V-ing với động từ chỉ trạng thái/cảm xúc (know, want, like, believe, understand).',
    ],
    memoryTipVi: 'Tuyệt đối tránh "I am knowing" hay "I am wanting" — nhóm động từ cảm nhận chỉ dùng Hiện tại đơn!',
    commonMistake: {
      wrong: 'I am understanding what you mean now.',
      right: 'I understand what you mean now.',
      whyVi: '"Understand" là động từ chỉ trạng thái nhận thức (stative verb), không chia thì tiếp diễn.',
    },
    examples: [
      { en: 'Usually I work from home, but today I’m working at a cafe.', vi: 'Thường mình làm việc ở nhà, nhưng hôm nay mình đang làm ở quán cà phê.' },
      { en: 'We’re flying to Da Nang this weekend.', vi: 'Cuối tuần này tụi mình sẽ bay đi Đà Nẵng.' },
    ],
  },
  {
    id: 'a2-comparatives',
    level: 'A2',
    titleVi: 'So sánh hơn & So sánh nhất',
    titleEn: 'Comparatives & Superlatives',
    emoji: '🏆',
    summaryVi: 'So sánh hai vật/người hoặc chọn ra cái nhất trong một nhóm.',
    formula: {
      positive: 'Tính từ ngắn: adj-er than · the adj-est',
      negative: 'Tính từ dài (2+ âm tiết): more + adj + than · the most + adj',
      question: 'Bất quy tắc: good → better → best · bad → worse → worst',
    },
    whenToUseVi: [
      'Nhận xét đồ ăn, sản phẩm, công việc, du lịch một cách tự nhiên.',
      'Có thể thêm "much / a bit / far" trước so sánh hơn để nhấn mạnh (much better, a bit cheaper).',
    ],
    memoryTipVi: 'Đừng bao giờ ghép đôi "more + adj-er" (sai: more cheaper, more better)! Chỉ chọn 1 trong 2.',
    commonMistake: {
      wrong: 'This laptop is more faster than my old one.',
      right: 'This laptop is much faster than my old one.',
      whyVi: '"Fast" là tính từ ngắn đã thêm "-er" thành "faster" nên không dùng thêm "more"; muốn nhấn mạnh hãy dùng "much".',
    },
    examples: [
      { en: 'Speaking out loud is much more effective than silent reading.', vi: 'Đọc to thành tiếng hiệu quả hơn nhiều so với đọc thầm.' },
      { en: 'This is the best pho I have ever tried!', vi: 'Đây là bát phở ngon nhất mình từng ăn!' },
    ],
  },

  // ================= B1 =================
  {
    id: 'b1-present-perfect',
    level: 'B1',
    titleVi: 'Hiện tại hoàn thành (vs Quá khứ đơn)',
    titleEn: 'Present Perfect',
    emoji: '🔗',
    summaryVi: 'Cây cầu nối quá khứ với hiện tại: trải nghiệm, thành tựu và việc kéo dài tới bây giờ.',
    formula: {
      positive: 'S + have / has + V3/V-ed',
      negative: 'S + haven’t / hasn’t + V3/V-ed',
      question: 'Have / Has + S + (ever) + V3/V-ed?',
    },
    whenToUseVi: [
      'Trải nghiệm cả đời (không nêu mốc thời gian cụ thể): Have you ever been to Japan?',
      'Việc bắt đầu trong quá khứ và vẫn tiếp diễn đến hiện tại (for + khoảng thời gian / since + mốc thời gian).',
      'Việc vừa mới xong và còn kết quả ở hiện tại (just, already, yet).',
    ],
    memoryTipVi: 'Có mốc quá khứ cụ thể (yesterday, in 2022) → Quá khứ đơn. Không có mốc cụ thể / vẫn còn liên quan hiện tại → Hiện tại hoàn thành!',
    commonMistake: {
      wrong: 'I have graduated from university in 2023.',
      right: 'I graduated from university in 2023.',
      whyVi: 'Vì có mốc thời gian đã chấm dứt "in 2023" nên bắt buộc dùng Quá khứ đơn.',
    },
    examples: [
      { en: 'I’ve studied English for three years, and I’m still improving.', vi: 'Mình đã học tiếng Anh được 3 năm và vẫn đang tiến bộ.' },
      { en: 'She has just finished her presentation.', vi: 'Cô ấy vừa mới hoàn thành bài thuyết trình.' },
      { en: 'Have you ever tried recording your own voice?', vi: 'Bạn đã bao giờ thử tự ghi âm giọng mình chưa?' },
    ],
  },
  {
    id: 'b1-conditionals-1-2',
    level: 'B1',
    titleVi: 'Câu điều kiện Loại 1 & Loại 2',
    titleEn: '1st & 2nd Conditionals',
    emoji: '🎲',
    summaryVi: 'Đặt giả thiết có thật trong tương lai (Loại 1) và giả thiết tưởng tượng ở hiện tại (Loại 2).',
    formula: {
      positive: 'Loại 1 (Có thật): If + Hiện tại đơn, S + will/can + V',
      negative: 'Loại 2 (Không thật ở hiện tại): If + Quá khứ đơn (were), S + would/could + V',
      question: 'What would you do if you won the lottery?',
    },
    whenToUseVi: [
      'Loại 1: Lời hứa, kế hoạch, cảnh báo có khả năng xảy ra thật.',
      'Loại 2: Ước mơ, lời khuyên lịch sự ("If I were you, I would...").',
    ],
    memoryTipVi: 'Mệnh đề chứa "If" KHÔNG BAO GIỜ chứa "will" hoặc "would" trong câu điều kiện chuẩn!',
    commonMistake: {
      wrong: 'If it will rain tomorrow, we will stay home.',
      right: 'If it rains tomorrow, we will stay home.',
      whyVi: 'Sau "If" ở câu điều kiện loại 1 chỉ chia Hiện tại đơn, không dùng "will".',
    },
    examples: [
      { en: 'If you practice 10 minutes a day, your fluency will skyrocket.', vi: 'Nếu bạn luyện 10 phút mỗi ngày, độ trôi chảy sẽ tăng vọt.' },
      { en: 'If I were you, I would accept that job offer.', vi: 'Nếu mình là bạn, mình sẽ nhận lời mời làm việc đó.' },
    ],
  },
  {
    id: 'b1-modals',
    level: 'B1',
    titleVi: 'Động từ khuyết thiếu (should / must / have to)',
    titleEn: 'Modal Verbs of Advice & Obligation',
    emoji: '🚦',
    summaryVi: 'Đưa lời khuyên tự nhiên, diễn tả sự bắt buộc và phân biệt "mustn’t" với "don’t have to".',
    formula: {
      positive: 'S + should / must / might / could + V (nguyên mẫu)',
      negative: 'mustn’t (CẤM làm) ≠ don’t have to (KHÔNG CẦN làm)',
      question: 'Should we + V? / Do I have to + V?',
    },
    whenToUseVi: [
      'should / ought to: Lời khuyên nhẹ nhàng.',
      'mustn’t: Cấm tuyệt đối (You mustn’t smoke here).',
      'don’t have to: Không bắt buộc, làm hay không tuỳ ý.',
    ],
    memoryTipVi: 'Cặp bẫy kinh điển: "You don’t have to pay" = miễn phí (không cần trả), còn "You mustn’t pay" = CẤM trả tiền!',
    commonMistake: {
      wrong: 'Tomorrow is Sunday, so I mustn’t wake up early.',
      right: 'Tomorrow is Sunday, so I don’t have to wake up early.',
      whyVi: 'Ý bạn là "không cần phải dậy sớm", không phải "bị cấm dậy sớm".',
    },
    examples: [
      { en: 'You don’t have to memorize every word — just use them in context.', vi: 'Bạn không cần học thuộc lòng từng từ — cứ dùng chúng trong ngữ cảnh.' },
      { en: 'You should take a short break before continuing.', vi: 'Bạn nên nghỉ giải lao một lát trước khi tiếp tục.' },
    ],
  },

  // ================= B2 =================
  {
    id: 'b2-passive-voice',
    level: 'B2',
    titleVi: 'Câu Bị động (Passive Voice)',
    titleEn: 'Passive Voice across Tenses',
    emoji: '🔄',
    summaryVi: 'Nhấn mạnh đối tượng chịu tác động — cực kỳ quan trọng trong IELTS Writing & báo cáo.',
    formula: {
      positive: 'S + be (chia theo thì) + V3/V-ed (+ by O)',
      negative: 'S + be + not + V3/V-ed (is being built, has been updated, will be sent)',
      question: 'Be + S + V3/V-ed?',
    },
    whenToUseVi: [
      'Khi không biết hoặc không quan trọng ai là người thực hiện hành động.',
      'Tạo văn phong khách quan, học thuật trong IELTS Task 1 & Task 2.',
    ],
    memoryTipVi: 'Luôn kiểm tra đủ 2 mảnh ghép: [BE chia đúng thì] + [V3/ed]. Thiếu một trong hai là sai cấu trúc!',
    commonMistake: {
      wrong: 'The report was submit yesterday. / This problem can solved easily.',
      right: 'The report was submitted yesterday. / This problem can be solved easily.',
      whyVi: 'Quên chia V3 ("submitted") hoặc quên "be" sau modal verb ("can be solved").',
    },
    examples: [
      { en: 'A new metro line is being constructed across the city.', vi: 'Một tuyến metro mới đang được xây dựng xuyên thành phố.' },
      { en: 'All your vocabulary cards are stored locally on your device.', vi: 'Tất cả thẻ từ vựng của bạn được lưu cục bộ trên thiết bị.' },
    ],
  },
  {
    id: 'b2-relative-clauses',
    level: 'B2',
    titleVi: 'Mệnh đề Quan hệ (who / which / that / whose)',
    titleEn: 'Relative Clauses',
    emoji: '🧩',
    summaryVi: 'Gộp hai câu rời rạc thành một câu phức mượt mà ăn điểm Grammatical Range Band 7.0+.',
    formula: {
      positive: 'Người: who/that · Vật: which/that · Sở hữu: whose + N · Nơi chốn: where',
      negative: 'Mệnh đề không xác định (có dấu phẩy): KHÔNG dùng "that"',
      question: 'Mệnh đề rút gọn: The person (who is) sitting there → The person sitting there',
    },
    whenToUseVi: [
      'Giải thích rõ thêm về người, vật hoặc cả một vế câu đứng trước (dùng ", which...").',
      'Nâng cấp bài viết từ chuỗi câu đơn cụt lủn sang câu phức mạch lạc.',
    ],
    memoryTipVi: 'Sau dấu phẩy KHÔNG BAO GIỜ dùng "that"! Ví dụ: "My phone, which I bought yesterday, ..." (sai: ", that").',
    commonMistake: {
      wrong: 'The colleague which helped me is very kind.',
      right: 'The colleague who helped me is very kind.',
      whyVi: '"Colleague" (đồng nghiệp) là người nên dùng "who" hoặc "that", không dùng "which".',
    },
    examples: [
      { en: 'She works for a startup that builds AI learning tools.', vi: 'Cô ấy làm cho một startup chuyên xây dựng công cụ học tập AI.' },
      { en: 'He passed the exam effortlessly, which surprised everyone.', vi: 'Anh ấy vượt qua kỳ thi nhẹ nhàng, điều khiến ai cũng bất ngờ.' },
    ],
  },
  {
    id: 'b2-used-to',
    level: 'B2',
    titleVi: 'Used to vs Be used to vs Get used to',
    titleEn: 'Habits & Adaptation',
    emoji: '🧠',
    summaryVi: 'Bộ ba cực dễ nhầm giữa "đã từng làm" và "đã quen với việc gì".',
    formula: {
      positive: 'used to + V (đã từng làm trong quá khứ, giờ hết rồi)',
      negative: 'be used to + V-ing / N (đã quen với việc gì ở hiện tại)',
      question: 'get used to + V-ing / N (đang tập làm quen dần với việc gì)',
    },
    whenToUseVi: [
      'Kể thói quen cũ hồi nhỏ → used to + V.',
      'Nói về việc thích nghi với môi trường, thời tiết, lịch làm việc mới → be/get used to + V-ing.',
    ],
    memoryTipVi: 'Cứ thấy có "be" hoặc "get" đứng trước "used to" thì phía sau PHẢI là V-ing hoặc Danh từ!',
    commonMistake: {
      wrong: 'I am used to wake up at 6 AM.',
      right: 'I am used to waking up at 6 AM.',
      whyVi: 'Trong "be used to", chữ "to" là giới từ chứ không phải "to V", nên phải đi với V-ing ("waking").',
    },
    examples: [
      { en: 'I used to be terrified of speaking English in public.', vi: 'Mình từng rất sợ nói tiếng Anh trước đám đông.' },
      { en: 'It took me a month to get used to living alone.', vi: 'Mình mất một tháng để làm quen dần với việc sống một mình.' },
    ],
  },

  // ================= C1 =================
  {
    id: 'c1-mixed-conditionals',
    level: 'C1',
    titleVi: 'Câu Điều kiện Loại 3 & Hỗn hợp',
    titleEn: '3rd & Mixed Conditionals',
    emoji: '⏳',
    summaryVi: 'Diễn tả sự tiếc nuối trong quá khứ và hệ quả kéo dài tới tận hôm nay.',
    formula: {
      positive: 'Loại 3: If + had + V3, S + would have + V3 (trái quá khứ)',
      negative: 'Hỗn hợp (Quá khứ → Hiện tại): If + had + V3, S + would + V (now)',
      question: 'Đảo ngữ nâng cao: Had I known earlier, I would have...',
    },
    whenToUseVi: [
      'Phân tích nguyên nhân – kết quả lịch sử, quyết định trong công việc và bài luận IELTS Band 7.5+.',
      'Tạo chiều sâu sắc thái cảm xúc khi kể chuyện hoặc phỏng vấn.',
    ],
    memoryTipVi: 'Nhìn kỹ chữ "now / today" ở vế sau: nếu kết quả xảy ra ở HIỆN TẠI thì chỉ dùng "would + V", không thêm "have V3"!',
    commonMistake: {
      wrong: 'If I would have studied harder, I would be fluent now.',
      right: 'If I had studied harder, I would be fluent now.',
      whyVi: 'Mệnh đề "If" dùng Quá khứ hoàn thành ("had studied"), tuyệt đối không dùng "would have".',
    },
    examples: [
      { en: 'If I had started practicing earlier, I would feel much more confident today.', vi: 'Giá như mình bắt đầu luyện sớm hơn thì hôm nay mình đã tự tin hơn nhiều rồi.' },
      { en: 'Had we left ten minutes earlier, we wouldn’t have missed the flight.', vi: 'Nếu tụi mình rời đi sớm 10 phút thì đã không lỡ chuyến bay.' },
    ],
  },
  {
    id: 'c1-participle-clauses',
    level: 'C1',
    titleVi: 'Mệnh đề Phân từ rút gọn',
    titleEn: 'Participle Clauses (V-ing / V3)',
    emoji: '✂️',
    summaryVi: 'Kỹ thuật rút gọn câu đỉnh cao giúp văn viết súc tích, tinh tế chuẩn học thuật C1.',
    formula: {
      positive: 'Chủ động: V-ing ..., S + V (Having + V3 ..., S + V)',
      negative: 'Bị động: V3/V-ed ..., S + V',
      question: 'Điều kiện bắt buộc: Hai vế PHẢI có cùng một chủ ngữ!',
    },
    whenToUseVi: [
      'Gộp hai hành động liên tiếp hoặc nguyên nhân – kết quả một cách trang trọng, ngắn gọn.',
      'Thay thế mệnh đề "Because / After / When + S + V" để tránh lặp từ.',
    ],
    memoryTipVi: 'Coi chừng lỗi "chủ ngữ lơ lửng" (Dangling Participle): Chủ ngữ ngay sau dấu phẩy phải là người thực hiện hành động V-ing!',
    commonMistake: {
      wrong: 'Walking down the street, the cafe caught my eye.',
      right: 'Walking down the street, I spotted a cozy cafe.',
      whyVi: 'Quán cà phê không thể tự "walking down the street" được — chủ ngữ sau dấu phẩy phải là "I".',
    },
    examples: [
      { en: 'Having analyzed the data thoroughly, the team revised its strategy.', vi: 'Sau khi phân tích kỹ dữ liệu, cả nhóm đã điều chỉnh chiến lược.' },
      { en: 'Designed for busy learners, the app focuses on five-minute sessions.', vi: 'Được thiết kế cho người bận rộn, ứng dụng tập trung vào các phiên học 5 phút.' },
    ],
  },
  {
    id: 'c1-reported-verbs',
    level: 'C1',
    titleVi: 'Động từ Tường thuật nâng cao',
    titleEn: 'Advanced Reporting Verbs',
    emoji: '🗣️',
    summaryVi: 'Thoát khỏi "He said / She told me" bằng các động từ chuẩn xác giàu sắc thái.',
    formula: {
      positive: 'V + to V: refuse, promise, offer, threaten · V + O + to V: advise, urge, persuade',
      negative: 'V + V-ing: admit, deny, suggest, regret · V + giới từ + V-ing: insist on, apologize for',
      question: 'suggest + V-ing / suggest (that) S + (should) + V',
    },
    whenToUseVi: [
      'Tóm tắt cuộc họp, tường thuật lại quan điểm trong bài viết học thuật và IELTS.',
      'Thể hiện chính xác thái độ người nói (phản đối, thừa nhận, đề xuất, cảnh báo).',
    ],
    memoryTipVi: 'Tuyệt đối KHÔNG dùng "suggest someone to do something"! Hãy dùng "suggest doing" hoặc "suggest that + S + V".',
    commonMistake: {
      wrong: 'She suggested me to watch English podcasts.',
      right: 'She suggested watching English podcasts. / She suggested that I watch...',
      whyVi: '"Suggest" không đi với cấu trúc "O + to V"; hãy đổi sang V-ing hoặc mệnh đề "that".',
    },
    examples: [
      { en: 'The mentor urged us to prioritize consistency over perfection.', vi: 'Người cố vấn thúc giục tụi mình ưu tiên sự đều đặn hơn là sự hoàn hảo.' },
      { en: 'He apologized for interrupting the speaker mid-sentence.', vi: 'Anh ấy xin lỗi vì đã ngắt lời diễn giả giữa chừng.' },
    ],
  },

  // ================= C2 =================
  {
    id: 'c2-inversion',
    level: 'C2',
    titleVi: 'Đảo ngữ Nhấn mạnh (Negative Inversion)',
    titleEn: 'Negative & Restrictive Inversion',
    emoji: '👑',
    summaryVi: 'Đảo trợ động từ lên trước chủ ngữ để tạo hiệu ứng hùng biện cực ấn tượng.',
    formula: {
      positive: 'Not only + Aux + S + V, but S + also + V',
      negative: 'Never / Rarely / Seldom / Little + Aux + S + V',
      question: 'Only after / Only by / Not until + cụm trạng ngữ + Aux + S + V',
    },
    whenToUseVi: [
      'Nhấn mạnh kịch tính trong bài luận C1–C2, bài phát biểu, thuyết trình chuyên nghiệp.',
      'Dùng có chừng mực (1–2 lần/bài viết) để đạt điểm ngữ pháp tối đa mà vẫn tự nhiên.',
    ],
    memoryTipVi: 'Với "Not until" và "Only when", phần đảo ngữ nằm ở MỆNH ĐỀ CHÍNH phía sau, không đảo ngay sau "Not until"!',
    commonMistake: {
      wrong: 'Not only he speaks English, he also speaks Japanese.',
      right: 'Not only does he speak English, but he also speaks Japanese.',
      whyVi: 'Khi đưa "Not only" lên đầu câu, bắt buộc đảo trợ động từ "does" lên trước chủ ngữ "he".',
    },
    examples: [
      { en: 'Rarely have I seen such remarkable progress in just one month.', vi: 'Hiếm khi nào mình thấy sự tiến bộ vượt bậc như vậy chỉ trong một tháng.' },
      { en: 'Not until you speak regularly do you truly internalize new vocabulary.', vi: 'Mãi đến khi bạn nói thường xuyên thì bạn mới thực sự thấm được từ vựng mới.' },
    ],
  },
  {
    id: 'c2-subjunctive',
    level: 'C2',
    titleVi: 'Giả định thức (Mandative Subjunctive)',
    titleEn: 'The Subjunctive Mood',
    emoji: '⚖️',
    summaryVi: 'Cấu trúc trang trọng dùng động từ nguyên mẫu không "s/ed" cho đề nghị, quy định, yêu cầu.',
    formula: {
      positive: 'demand / insist / recommend / suggest + that + S + V (nguyên mẫu)',
      negative: 'It is essential / vital / imperative + that + S + (not) + V (nguyên mẫu)',
      question: 'Bị động giả định: ... that + S + be + V3',
    },
    whenToUseVi: [
      'Văn bản chính sách, email công sở cấp cao, bài luận học thuật và IELTS Band 8.0+.',
      'Bất kể chủ ngữ là he/she/it hay quá khứ, động từ trong mệnh đề giả định luôn ở nguyên mẫu (kể cả "be"!).',
    ],
    memoryTipVi: 'Thấy "It is crucial that he BE..." hay "They demanded that she NOT leave" là chuẩn C2 chứ không phải sai ngữ pháp nhé!',
    commonMistake: {
      wrong: 'It is vital that every candidate submits the form on time. (chưa chuẩn giả định trang trọng)',
      right: 'It is vital that every candidate submit the form on time.',
      whyVi: 'Trong giả định thức trang trọng (đặc biệt tiếng Anh-Mỹ & học thuật), động từ giữ nguyên mẫu không thêm "-s".',
    },
    examples: [
      { en: 'The committee recommended that the policy be revised immediately.', vi: 'Ủy ban kiến nghị chính sách cần được rà soát ngay lập tức.' },
      { en: 'It is imperative that every learner not fear making mistakes.', vi: 'Điều tối quan trọng là mọi người học không sợ mắc lỗi.' },
    ],
  },
  {
    id: 'c2-cleft-sentences',
    level: 'C2',
    titleVi: 'Câu Chẻ Nhấn mạnh (Cleft Sentences)',
    titleEn: 'It-cleft & What-cleft Sentences',
    emoji: '💎',
    summaryVi: 'Chiếu đèn spotlight vào đúng thông tin bạn muốn người nghe chú ý nhất.',
    formula: {
      positive: 'It-cleft: It is/was + [trọng tâm] + that/who + phần còn lại',
      negative: 'What-cleft: What + S + V + is/was + [trọng tâm]',
      question: 'All-cleft: All (that) I need is + ...',
    },
    whenToUseVi: [
      'Nhấn mạnh lý do, quan điểm cá nhân hoặc làm rõ hiểu lầm trong thảo luận sâu.',
      'Giúp bài nói IELTS Speaking Part 3 và bài viết nghe sắc bén, giàu nhịp điệu.',
    ],
    memoryTipVi: 'Câu What-cleft cực dễ dùng trong giao tiếp hằng ngày: "What I love most about this place is the atmosphere!"',
    commonMistake: {
      wrong: 'What surprises me are his calm attitude.',
      right: 'What surprises me is his calm attitude.',
      whyVi: 'Danh từ trọng tâm phía sau là số ít ("attitude") nên động từ "to be" phải chia số ít "is".',
    },
    examples: [
      { en: 'What truly sets fluent speakers apart is their comfort with making mistakes.', vi: 'Điều thực sự làm nên khác biệt của người nói lưu loát là sự thoải mái khi mắc lỗi.' },
      { en: 'It was daily consistency, not talent, that transformed her pronunciation.', vi: 'Chính sự đều đặn hằng ngày, chứ không phải năng khiếu, đã thay đổi phát âm của cô ấy.' },
    ],
  },
];
