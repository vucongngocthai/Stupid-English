import type { CatActivityEvent, CatMood, CatSassLevel } from '../types';

export interface CatContextInput {
  catName: string;
  sassLevel: CatSassLevel;
  todayXP: number;
  dailyGoalXP: number;
  streak: number;
  totalXP: number;
  dueVocabCount: number;
  completedGrammarCount: number;
  hour: number;
}

export interface CatQuip {
  text: string;
  mood: CatMood;
}

type SituationKey =
  | 'goalReached'
  | 'lateNight'
  | 'streakZero'
  | 'zeroToday'
  | 'dueVocab'
  | 'highStreak'
  | 'inProgress'
  | 'poked';

const DIALOGUE_BANK: Record<CatSassLevel, Record<SituationKey, CatQuip[]>> = {
  // 1. DỊU DÀNG: Ấm áp, tinh tế, chân thành như người bạn thân ngồi học cùng — không sến, không kịch
  gentle: {
    goalReached: [
      { text: 'Xong mục tiêu hôm nay rồi nè. Nghỉ tay uống ngụm nước đi, hôm nay bạn làm tốt lắm.', mood: 'happy' },
      { text: 'Đủ chỉ tiêu rồi đó. Tự thưởng cho mình một buổi tối thật thoải mái nha.', mood: 'happy' },
      { text: 'Mỗi ngày một chút như vậy là giỏi lắm rồi. Hôm nay bạn vất vả rồi nè.', mood: 'happy' },
    ],
    lateNight: [
      { text: 'Muộn rồi mà vẫn ngồi học à? Làm nốt bài ngắn này rồi đi ngủ sớm cho đỡ mệt nha.', mood: 'deadpan' },
      { text: 'Khuya rồi đó, cố thêm vài phút thôi rồi nghỉ ngơi cho mắt thư giãn nhé.', mood: 'huh' },
    ],
    streakZero: [
      { text: 'Mất chuỗi cũng không sao đâu, hôm nay mình bắt đầu lại nhẹ nhàng từ ngày đầu nha.', mood: 'crying_thumb' },
      { text: 'Bận quá nên lỡ nhịp chút thôi mà. Hôm nay làm 1 bài ngắn lấy lại đà nhé.', mood: 'happy' },
    ],
    zeroToday: [
      { text: 'Hôm nay có mệt không? Mình cùng làm nhẹ 1 bài ngắn cho đỡ quên mặt chữ nha.', mood: 'happy' },
      { text: 'Không cần vội đâu, mở lật vài thẻ từ vựng thôi cũng là một khởi đầu đẹp rồi.', mood: 'happy' },
      { text: 'Chào bạn, lúc nào rảnh tay thì ghé học cùng mình vài phút nhé.', mood: 'huh' },
    ],
    dueVocab: [
      { text: 'Có {due} từ đến hạn ôn rồi nè, lướt nhanh 2 phút để nhớ sâu hơn nha.', mood: 'crying_thumb' },
      { text: 'Còn {due} thẻ từ vựng đang chờ bạn xem lại đó, ôn nhẹ cho khỏi trôi mất nhé.', mood: 'happy' },
    ],
    highStreak: [
      { text: 'Giữ đều được {streak} ngày liền rồi, nể sự kiên trì của bạn thật sự luôn.', mood: 'happy' },
      { text: '{streak} ngày liên tiếp rồi đó, còn {xpLeft} XP nữa là tròn ngày hôm nay nè.', mood: 'smug' },
    ],
    inProgress: [
      { text: 'Sắp xong rồi, còn {xpLeft} XP nữa thôi. Từ từ làm là chạm mục tiêu ngay.', mood: 'happy' },
      { text: 'Bạn đang đi đúng nhịp lắm đó, cố thêm {xpLeft} XP nữa nha.', mood: 'happy' },
    ],
    poked: [
      { text: 'Hửm, gọi mình có chuyện gì nè? Mình vẫn ngồi đây học chung với bạn mà.', mood: 'huh' },
      { text: 'Mỏi mắt thì nghỉ một xíu rồi học tiếp nha, không cần tự ép quá đâu.', mood: 'happy' },
      { text: 'Chạm một cái lấy động lực xong rồi mình làm tiếp bài nhẹ nhé.', mood: 'happy' },
      { text: 'Có chuyện gì khó cứ từ từ gỡ từng chút một, mình ở đây mà.', mood: 'crying_thumb' },
    ],
  },

  // 2. CÀ KHỊA NHẸ: Tỉnh bơ, duyên dáng kiểu bạn thân hay khịa mặn mà vẫn có tâm
  sassy: {
    goalReached: [
      { text: 'Ồ xong KPI rồi kìa. Mai nhớ giữ phong độ chứ đừng có mất tích nha.', mood: 'huh' },
      { text: 'Chăm đột xuất làm tui hơi bất ngờ đó, thôi cũng đáng khen một câu.', mood: 'smug' },
      { text: 'Đạt mục tiêu rồi, đỡ lười hơn hôm qua được chút đỉnh.', mood: 'happy' },
    ],
    lateNight: [
      { text: 'Gần nửa đêm mới nhớ tới tiếng Anh, đúng gu nước tới chân mới nhảy luôn.', mood: 'sideeye' },
      { text: 'Khuya rồi còn mở app cày, mai có kèo gì gấp hả bạn?', mood: 'huh' },
      { text: 'Giờ này mới học thì làm lẹ 1 bài rồi đi ngủ đi, mai lại ngáp ngắn ngáp dài.', mood: 'deadpan' },
    ],
    streakZero: [
      { text: 'Chuỗi về 0 tròn trĩnh rồi kìa, hôm qua mải lướt gì mà quên luôn app thế?', mood: 'sideeye' },
      { text: 'Đứt streak rồi, thôi bấm làm 1 bài cứu vãn danh dự đi bạn.', mood: 'crying_thumb' },
    ],
    zeroToday: [
      { text: 'Mở app lên ngắm giao diện hay có định học thật không đây?', mood: 'sideeye' },
      { text: 'Hôm nay vẫn 0 XP tròn trĩnh, định cho não nghỉ phép luôn à?', mood: 'deadpan' },
      { text: 'Thôi khỏi giải thích, lướt điện thoại nãy giờ mới sực nhớ tới tui đúng không.', mood: 'smug' },
    ],
    dueVocab: [
      { text: 'Có {due} từ vựng sắp đóng bụi rồi kìa, qua lật nhanh đi không quên sạch.', mood: 'sideeye' },
      { text: '{due} thẻ hôm trước mới học mà nay nhìn lại có còn nhận ra nhau không đó?', mood: 'huh' },
    ],
    highStreak: [
      { text: 'Giữ được {streak} ngày luôn cơ à? Cố nốt {xpLeft} XP không mai lại tiếc.', mood: 'smug' },
      { text: '{streak} ngày liên tiếp rồi đó, đừng để thiếu {xpLeft} XP làm đứt mạch nha.', mood: 'happy' },
    ],
    inProgress: [
      { text: 'Mới đi được nửa đường, còn {xpLeft} XP nữa. Đừng có tắt app ngang nha.', mood: 'sideeye' },
      { text: 'Đang có trớn rồi, làm nốt {xpLeft} XP cho gọn ngày đi bạn.', mood: 'smug' },
    ],
    poked: [
      { text: 'Chọt nữa cũng không tự cộng XP đâu, bấm vô học đi bạn.', mood: 'sideeye' },
      { text: 'Rảnh tay ghê, rảnh vậy qua lật vài cái flashcard đi.', mood: 'huh' },
      { text: 'Nhìn mặt tui giống đang rảnh ngồi cho bạn chọt giải trí lắm hả?', mood: 'deadpan' },
      { text: 'Chọt cho đã tay rồi nhớ bấm vô bài học giùm cái nha.', mood: 'smug' },
      { text: 'Thôi đừng có chọc nữa, đi học bài đi trời ơi.', mood: 'scream' },
    ],
  },

  // 3. XÉO SẮC: Lạnh lùng, tinh tế, mỉa mai sâu cay, nói ít đau nhiều — KHÔNG la hét IN HOA kiểu kịch
  savage: {
    goalReached: [
      { text: 'Xong mục tiêu rồi à? Khen một câu cho vui chứ ngày mai chắc lại lặn.', mood: 'smug' },
      { text: 'Cuối cùng cũng xong. Tưởng bạn định để thanh tiến độ đó làm kỷ niệm.', mood: 'sideeye' },
      { text: 'Hôm nay đột nhiên có trách nhiệm với bản thân ghê, lạ thật.', mood: 'huh' },
    ],
    lateNight: [
      { text: 'Nửa đêm mới mở app, chắc vừa thấy người ta khoe IELTS xong thấy nhột chứ gì.', mood: 'sideeye' },
      { text: 'Cả ngày rảnh không học, tới giờ đi ngủ mới diễn cảnh chăm chỉ.', mood: 'deadpan' },
    ],
    streakZero: [
      { text: 'Chuỗi 0 ngày. Đều đặn thật, đều đặn bỏ cuộc.', mood: 'deadpan' },
      { text: 'Mất streak rồi kìa, bảo sao mãi chưa thấy tiến bộ.', mood: 'sideeye' },
    ],
    zeroToday: [
      { text: 'Tải app về cho đủ bộ sưu tập icon trên màn hình hay gì?', mood: 'sideeye' },
      { text: '0 XP. Miệng thì muốn giỏi tiếng Anh, tay thì bận lướt mạng.', mood: 'deadpan' },
      { text: 'Cứ giữ tốc độ này đi, ba năm nữa vẫn tự tin nói mỗi câu "I am fine, thank you".', mood: 'smug' },
      { text: 'Không học cũng không sao, người khác học giùm phần cơ hội của bạn.', mood: 'deadpan' },
    ],
    dueVocab: [
      { text: '{due} từ lưu cho sang kho xong để đó đóng bụi, hợp lý ghê.', mood: 'sideeye' },
      { text: 'Có {due} từ sắp quên sạch rồi kìa, hay định học lại từ đầu cho mới mẻ?', mood: 'smug' },
    ],
    highStreak: [
      { text: 'Giữ được {streak} ngày cũng khá, để xem bao giờ tự phá kỷ lục lười.', mood: 'smug' },
      { text: '{streak} ngày rồi mà còn thiếu {xpLeft} XP, định dừng ngay trước vạch đích cho kịch tính à?', mood: 'sideeye' },
    ],
    inProgress: [
      { text: 'Còn thiếu {xpLeft} XP nữa, định bỏ ngang như mấy lần trước đúng không.', mood: 'sideeye' },
      { text: 'Làm nửa vời là sở trường rồi, thử một lần làm cho tới xem sao.', mood: 'deadpan' },
    ],
    poked: [
      { text: 'Chọt thêm mười lần nữa tiếng Anh nó cũng không tự chui vô đầu đâu.', mood: 'deadpan' },
      { text: 'Tay bấm học thì nặng như đeo tạ, tay chọt màn hình thì nhanh ghê.', mood: 'sideeye' },
      { text: 'Rảnh cỡ này mà lúc nào cũng than không có thời gian học, hay thật.', mood: 'huh' },
      { text: 'Nhìn gì, lo mà ôn bài đi trước khi quên sạch.', mood: 'sideeye' },
      { text: 'Không có việc gì làm thì đi ôn từ vựng, đừng làm phiền tui.', mood: 'deadpan' },
    ],
  },
};

const MOOD_QUIPS_BY_SASS: Record<CatSassLevel, Record<CatMood, string>> = {
  gentle: {
    sideeye: 'Để ý kỹ chút xíu thôi, có chỗ nào chưa hiểu thì cứ đọc chậm lại nha.',
    crying_thumb: 'Khó quá thì nghỉ một nhịp rồi làm tiếp, bạn đang cố gắng tốt lắm rồi.',
    huh: 'Ủa có từ nào lạ hả? Bấm Tra từ nhanh để xem liền cho đỡ vướng nhé.',
    smug: 'Hôm nay bạn tập trung ghê, nhìn là thấy sắp tiến bộ rõ rệt rồi đó.',
    scream: 'Khoan đã, uống ngụm nước hít thở sâu một cái cho tỉnh táo nào.',
    deadpan: 'Hơi buồn ngủ rồi đúng không? Làm nốt 1 bài ngắn thôi rồi nghỉ nha.',
    happy: 'Nhìn bạn chịu khó học như vậy thấy vui lây luôn đó.',
  },
  sassy: {
    sideeye: 'Nhìn gì mà nhìn, hôm nay đã đụng vô bài nào chưa đó bạn?',
    crying_thumb: 'Quên từ có mấy lần thôi mà, bình tĩnh, não cá vàng vẫn cứu được.',
    huh: 'Từ này hôm qua mới gặp mà nay nhìn như chữ ngoài hành tinh luôn ha?',
    smug: 'Để coi đợt này bạn giữ được chuỗi học mấy ngày trước khi sủi nha.',
    scream: 'Thôi dẹp điện thoại qua một bên, bấm vô học 1 bài đi trời ơi.',
    deadpan: 'Thôi khỏi phân trần, biết thừa vừa lướt mạng quên giờ học rồi.',
    happy: 'Nay tự giác dữ vậy, giữ phong độ này thêm vài hôm nữa xem nào.',
  },
  savage: {
    sideeye: 'Ánh mắt này dành riêng cho mấy người mở app lên rồi chỉ đứng nhìn.',
    crying_thumb: 'Thôi cũng thông cảm, không phải ai cũng có duyên với sự chăm chỉ.',
    huh: 'Đừng nói là học mấy lần rồi mà nhìn lại vẫn thấy mới tinh nha.',
    smug: 'Tự tin lắm, để lát vào bài kiểm tra xem còn cười nổi không.',
    scream: 'Định đợi tới lúc cần dùng tiếng Anh gấp mới bắt đầu hoảng à?',
    deadpan: 'Nhìn độ lười này xong tự nhiên không còn gì để nói luôn.',
    happy: 'Lâu lâu mới thấy được một bữa học hành tử tế, ghi nhận.',
  },
};

export function pickMoodQuip(mood: CatMood, sassLevel: CatSassLevel = 'sassy'): string {
  const bank = MOOD_QUIPS_BY_SASS[sassLevel] ?? MOOD_QUIPS_BY_SASS.sassy;
  return bank[mood];
}

function interpolate(template: string, ctx: CatContextInput): string {
  const xpLeft = Math.max(0, ctx.dailyGoalXP - ctx.todayXP);
  return template
    .replace(/\{catName\}/g, ctx.catName || 'Mèo Ngáo')
    .replace(/\{due\}/g, String(ctx.dueVocabCount))
    .replace(/\{streak\}/g, String(ctx.streak))
    .replace(/\{xpLeft\}/g, String(xpLeft));
}

export function pickContextQuip(
  ctx: CatContextInput & { level?: string },
  seed = 0,
): CatQuip {
  const bank = DIALOGUE_BANK[ctx.sassLevel] ?? DIALOGUE_BANK.sassy;
  let key: SituationKey = 'inProgress';

  if (ctx.todayXP >= ctx.dailyGoalXP) {
    key = 'goalReached';
  } else if (ctx.hour >= 22 || ctx.hour < 5) {
    key = 'lateNight';
  } else if (ctx.todayXP === 0 && ctx.streak === 0 && ctx.totalXP > 0) {
    key = 'streakZero';
  } else if (ctx.todayXP === 0) {
    key = 'zeroToday';
  } else if (ctx.dueVocabCount >= 3) {
    key = 'dueVocab';
  } else if (ctx.streak >= 3) {
    key = 'highStreak';
  } else {
    key = 'inProgress';
  }

  const list = bank[key];
  const chosen = list[Math.abs(seed) % list.length];
  const text = interpolate(chosen.text, ctx).replace(/\{level\}/g, ctx.level ?? 'hiện tại');
  return { text, mood: chosen.mood };
}

export function pickPokeQuip(
  ctx: CatContextInput & { level?: string },
  pokeIndex: number,
): CatQuip {
  const bank = DIALOGUE_BANK[ctx.sassLevel] ?? DIALOGUE_BANK.sassy;
  const list = bank.poked;
  const chosen = list[Math.abs(pokeIndex) % list.length];
  const text = interpolate(chosen.text, ctx).replace(/\{level\}/g, ctx.level ?? 'hiện tại');
  return { text, mood: chosen.mood };
}

// 0-token Dynamic Island reaction bank for in-lesson roasts & cheers
const ACTIVITY_BANK: Record<CatSassLevel, Record<CatActivityEvent, CatQuip[]>> = {
  gentle: {
    quizWrong: [
      { text: 'Chưa đúng câu này nhưng không sao, đọc kỹ giải thích là nhớ dai lắm đó.', mood: 'crying_thumb' },
      { text: 'Hơi nhầm xíu thôi, sai lúc luyện tập mới là lúc nhớ lâu nhất nè.', mood: 'huh' },
      { text: 'Bình tĩnh nha, câu này nhiều người hay vấp lắm. Qua câu sau gỡ lại nhé.', mood: 'happy' },
    ],
    quizCombo: [
      { text: 'Đúng liền {extra} câu rồi kìa, nhịp học hôm nay mượt quá trời.', mood: 'happy' },
      { text: '{extra} câu liên tiếp chuẩn không lệch câu nào, giỏi quá luôn.', mood: 'smug' },
    ],
    quizFinishHigh: [
      { text: 'Hoàn thành xuất sắc ({extra}), nỗ lực của bạn xứng đáng lắm đó.', mood: 'happy' },
      { text: 'Điểm {extra} đẹp quá trời, hôm nay bạn làm tốt thật sự.', mood: 'happy' },
    ],
    quizFinishLow: [
      { text: 'Xong bài rồi ({extra}). Quan trọng là bạn đã làm tới cuối, ôn lại xíu là lên ngay.', mood: 'crying_thumb' },
      { text: 'Kết quả {extra} cũng cho mình biết chỗ nào cần xem kỹ hơn rồi nè, cố lên nha.', mood: 'happy' },
    ],
    flashcardHard: [
      { text: 'Từ "{extra}" hơi khó nhớ chút ha, để lát nữa mình nhắc lại giúp bạn nha.', mood: 'crying_thumb' },
      { text: 'Chưa nhớ "{extra}" ngay cũng bình thường mà, gặp vài lần là quen liền.', mood: 'huh' },
    ],
    flashcardGood: [
      { text: 'Nhớ ổn từ "{extra}" rồi đó, cứ đều đặn như vậy nhé.', mood: 'happy' },
    ],
    flashcardEasy: [
      { text: 'Thuộc làu "{extra}" luôn rồi nè, nhẹ nhàng quá.', mood: 'happy' },
      { text: 'Nắm chắc từ "{extra}" rồi, tiến bộ rõ rệt luôn đó.', mood: 'smug' },
    ],
    pronunciationPass: [
      { text: 'Phát âm "{extra}" nghe rõ và tự nhiên lắm, êm tai thật sự.', mood: 'happy' },
      { text: 'Đọc "{extra}" chuẩn rồi nè, giữ nguyên cách nhấn âm này nhé.', mood: 'smug' },
    ],
    pronunciationFail: [
      { text: 'Gần chuẩn từ "{extra}" rồi đó, nghe lại loa một nhịp rồi thử chậm lại chút nha.', mood: 'crying_thumb' },
      { text: 'Hơi lệch nhẹ xíu ở từ "{extra}" thôi, thử lại lần nữa là mượt liền.', mood: 'huh' },
    ],
  },

  sassy: {
    quizWrong: [
      { text: 'Bấm hơi vội rồi bạn ơi, đọc kỹ đề giùm cái.', mood: 'sideeye' },
      { text: 'Câu này chọn bằng trực giác đúng không? Trực giác nay hơi lệch nha.', mood: 'huh' },
      { text: 'Sai nhẹ một pha, may là đang luyện chứ chưa đi thi thật.', mood: 'deadpan' },
      { text: 'Nhìn đáp án xong thấy quen quen mà chọn trượt mới đau chứ.', mood: 'crying_thumb' },
    ],
    quizCombo: [
      { text: 'Đúng liền {extra} câu, nay ăn gì mà tỉnh táo dữ vậy?', mood: 'huh' },
      { text: '{extra} câu thông suốt, bắt đầu thấy có tương lai rồi đó.', mood: 'smug' },
    ],
    quizFinishHigh: [
      { text: 'Được {extra} luôn cơ à, nay phong độ ổn áp phết.', mood: 'smug' },
      { text: 'Chốt sổ {extra}, đỡ hơn kỳ vọng của tui một bậc rồi đó.', mood: 'happy' },
    ],
    quizFinishLow: [
      { text: 'Điểm {extra} hơi mong manh nha, kéo lên xem lại giải thích đi bạn.', mood: 'sideeye' },
      { text: 'Kết quả {extra}... thôi coi như nháp, lát làm lượt nữa gỡ gạc.', mood: 'crying_thumb' },
    ],
    flashcardHard: [
      { text: 'Mới gặp "{extra}" hôm trước mà nay nhìn như người lạ luôn ha.', mood: 'huh' },
      { text: 'Não cá vàng vừa bấm nút xóa từ "{extra}" khỏi bộ nhớ rồi.', mood: 'sideeye' },
      { text: 'Lại quên "{extra}" à? Để 10 phút sau tui lôi ra hỏi lại.', mood: 'crying_thumb' },
    ],
    flashcardGood: [
      { text: 'Nhớ được "{extra}" rồi, tạm yên tâm cho qua vòng này.', mood: 'smug' },
    ],
    flashcardEasy: [
      { text: 'Thuộc thật chưa hay bấm Dễ cho qua lẹ đó?', mood: 'sideeye' },
      { text: 'Xịn nha, "{extra}" qua cái vèo không cần suy nghĩ.', mood: 'happy' },
    ],
    pronunciationPass: [
      { text: 'Đọc "{extra}" nghe ổn áp phết, có tố chất đó nha.', mood: 'smug' },
      { text: 'Phát âm "{extra}" mượt rồi, giữ nguyên khẩu hình này nhé.', mood: 'happy' },
    ],
    pronunciationFail: [
      { text: 'Đọc "{extra}" nghe hơi lạ tai à nha, bấm loa nghe lại thử coi.', mood: 'sideeye' },
      { text: 'Âm cuối của "{extra}" rớt đâu mất tiêu rồi, đọc rõ lại nào.', mood: 'huh' },
    ],
  },

  savage: {
    quizWrong: [
      { text: 'Đáp án rõ như ban ngày mà vẫn né được, cũng có tài.', mood: 'sideeye' },
      { text: 'Chọn rất dứt khoát, tiếc là dứt khoát sai.', mood: 'deadpan' },
      { text: 'Không biết thì nói không biết, bấm đại nhìn nó lộ lắm.', mood: 'sideeye' },
      { text: 'Câu này mà sai thì kiến thức nền đang kêu cứu rồi đó.', mood: 'smug' },
      { text: 'Đọc đề bằng mắt chứ đừng đọc bằng niềm tin.', mood: 'deadpan' },
    ],
    quizCombo: [
      { text: 'Đúng {extra} câu liền, hy vọng là hiểu thật chứ không phải ăn may.', mood: 'sideeye' },
      { text: '{extra} câu đúng liên tiếp. Đừng vội gáy, câu sau mới biết mặt nhau.', mood: 'smug' },
    ],
    quizFinishHigh: [
      { text: 'Được {extra}, tạm chấp nhận. Đừng lấy đó làm cớ nghỉ học ba ngày tới.', mood: 'smug' },
      { text: 'Điểm {extra}, cuối cùng cũng chịu dùng não một bữa.', mood: 'huh' },
    ],
    quizFinishLow: [
      { text: '{extra}. Nhìn điểm xong tự thấy có lỗi với tiền mạng chưa?', mood: 'deadpan' },
      { text: 'Kết quả {extra}, kiến thức đi vào tai này rồi đi thẳng ra tai kia luôn ha.', mood: 'sideeye' },
    ],
    flashcardHard: [
      { text: 'Lại quên "{extra}". Học kiểu này chắc tới Tết năm sau mới thuộc.', mood: 'deadpan' },
      { text: '"{extra}" gặp mấy lần rồi mà vẫn như lần đầu mới quen, bộ nhớ đỉnh thật.', mood: 'sideeye' },
      { text: 'Lưu "{extra}" cho oai rồi không nhớ nghĩa, đúng bài luôn.', mood: 'smug' },
    ],
    flashcardGood: [
      { text: 'Nhớ sương sương "{extra}" thôi à, mai hỏi lại chắc lại ngơ.', mood: 'sideeye' },
    ],
    flashcardEasy: [
      { text: 'Bấm Dễ nhanh thế, lát vào bài kiểm tra sai thì đừng đổ tại đề.', mood: 'sideeye' },
      { text: 'Ừ thì "{extra}" dễ, mong mấy từ khó bạn cũng tự tin được vậy.', mood: 'smug' },
    ],
    pronunciationPass: [
      { text: 'Đọc "{extra}" nghe cũng ra dáng rồi đó, đỡ đau tai hơn trước.', mood: 'smug' },
      { text: 'Lần này đọc "{extra}" chuẩn, chứng tỏ làm được mà tại hay lười.', mood: 'sideeye' },
    ],
    pronunciationFail: [
      { text: 'Đọc "{extra}" kiểu đó chắc người bản xứ cũng phải xin phụ đề.', mood: 'deadpan' },
      { text: 'Nghe bạn đọc "{extra}" xong tự nhiên thấy thương cái micro.', mood: 'sideeye' },
      { text: 'Âm cuối nuốt sạch, trọng âm lạc trôi. Nghe loa rồi đọc lại giùm.', mood: 'deadpan' },
    ],
  },
};

export function pickActivityQuip(
  event: CatActivityEvent,
  catName: string | undefined,
  sassLevel: CatSassLevel | undefined,
  extra = '',
  seed = Date.now(),
): CatQuip {
  const bank = ACTIVITY_BANK[sassLevel ?? 'sassy'] ?? ACTIVITY_BANK.sassy;
  const list = bank[event];
  const chosen = list[Math.abs(seed) % list.length];
  const text = chosen.text
    .replace(/\{catName\}/g, catName?.trim() || 'Mèo Ngáo')
    .replace(/\{extra\}/g, extra);
  return { text, mood: chosen.mood };
}
