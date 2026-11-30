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
  gentle: {
    goalReached: [
      { text: 'Happy happy happy~ Sen nấu đầy nồi súp hôm nay rồi nè 🍲✨', mood: 'happy' },
      { text: '{catName} tự hào về sen quá đi, thưởng cho sen một bát súp nóng hổi nhé!', mood: 'happy' },
    ],
    lateNight: [
      { text: 'Khuya rồi mà sen vẫn chăm ghê, làm 1 bài nhẹ rồi đi ngủ sớm nha 🌙', mood: 'deadpan' },
      { text: 'Hả giờ này sen vẫn thức học á? Giỏi nhưng nhớ giữ sức khỏe nhé!', mood: 'huh' },
    ],
    streakZero: [
      { text: 'Không sao đâu sen... bắt đầu lại từ ngày 1 thôi mà... ổn mà 👍😿', mood: 'crying_thumb' },
      { text: 'Mình cùng nhóm lại lửa bếp súp hôm nay nhé sen!', mood: 'happy' },
    ],
    zeroToday: [
      { text: 'Chào sen! Bếp đang chờ sen vào học 1 bài Ngữ pháp hoặc Flashcard nè 🍲', mood: 'happy' },
      { text: 'Ủa hôm nay sen định ăn món gì? Vào thái cà rốt ngữ pháp cùng {catName} nha!', mood: 'huh' },
    ],
    dueVocab: [
      { text: 'Có {due} từ vựng đang chờ sen ôn đó, lật nhanh 2 phút thôi nè 🐟', mood: 'crying_thumb' },
      { text: 'Kho cá có {due} thẻ đến hạn rồi, mình phủi bụi cùng nhau nha sen!', mood: 'happy' },
    ],
    highStreak: [
      { text: 'Giữ vững {streak} ngày liên tiếp rồi, sen đỉnh quá đi mất! 🐾✨', mood: 'happy' },
      { text: '{catName} mê sự chăm chỉ {streak} ngày của sen ghê, cố thêm {xpLeft} XP nữa nha!', mood: 'smug' },
    ],
    inProgress: [
      { text: 'Súp sắp chín rồi! Còn {xpLeft} XP nữa là chạm mục tiêu hôm nay đó sen 🍲', mood: 'happy' },
      { text: 'Cố lên nào, {catName} đang khuấy nồi cổ vũ sen nè!', mood: 'smug' },
    ],
    poked: [
      { text: 'Meo~ Sen xoa đầu {catName} thích quá, vào học cùng nhau nha! ✨', mood: 'happy' },
      { text: 'Huh?! Sen gọi {catName} hả? Nồi súp đang đợi sen kìa!', mood: 'huh' },
      { text: 'Không sao đâu, chọt xong rồi vào học 1 bài là đẹp 👍😿', mood: 'crying_thumb' },
    ],
  },

  sassy: {
    goalReached: [
      { text: 'Huh?! Hôm nay mưa sao băng à? Sen đạt mục tiêu ngày thật luôn?! 👑🍲', mood: 'huh' },
      { text: 'Happy happy happy~ Đỡ ngáo hơn hôm qua 1% rồi đó, thưởng bát súp nè ✨', mood: 'happy' },
      { text: 'Hehe cũng ra gì đấy, để xem mai sen có giữ nổi phong độ không nha 😼', mood: 'smug' },
    ],
    lateNight: [
      { text: 'Gần nửa đêm mới chịu mở app, nước tới chân mới nhảy đúng gu sen luôn 🌙', mood: 'sideeye' },
      { text: 'Hết cứu... giờ này mới nhóm bếp, làm lẹ 1 bài rồi đi ngủ giùm trẫm cái 😑', mood: 'deadpan' },
      { text: 'Huh? Không ngủ mà giờ này mò vô học, mai kiểm tra đột xuất hả sen?', mood: 'huh' },
    ],
    streakZero: [
      { text: 'Không sao đâu sen... chuỗi 0 ngày thôi mà... ổn mà... 👍😿', mood: 'crying_thumb' },
      { text: 'Chuỗi 0 ngày tròn trĩnh đẹp quá ha, y như tương lai nếu cứ lướt Reels tiếp 👀', mood: 'sideeye' },
      { text: 'TẮT BẾP RỒI SEN ƠIII! Bấm học ngay 1 bài giữ danh dự đi!! 💢', mood: 'scream' },
    ],
    zeroToday: [
      { text: 'Ồ, quý hóa quá, nay sen nhớ ra mình có tải app học tiếng Anh cơ đấy 👀', mood: 'sideeye' },
      { text: 'Thôi khỏi giải thích, {catName} biết thừa sen mới lướt TikTok 2 tiếng xong 😑', mood: 'deadpan' },
      { text: 'Nồi súp 0 XP lạnh ngắt rồi... nhưng không sao, trẫm nhịn đói cũng quen rồi 👍😿', mood: 'crying_thumb' },
      { text: 'Hehe định đứng ngắm mặt trẫm tới chiều hay chịu bấm học bài đây sen? 😼', mood: 'smug' },
    ],
    dueVocab: [
      { text: 'Có {due} từ vựng mốc meo sắp thành đồ cổ rồi kìa, vô phủi bụi lẹ đi sen 👀', mood: 'sideeye' },
      { text: 'Huh? {due} thẻ Flashcard hôm qua mới học mà nay quên sạch rồi hả?!', mood: 'huh' },
      { text: 'VÔ ÔN {due} TỪ VỰNG NGAY TRƯỚC KHI NÃO CÁ VÀNG RESET HẾT!! 💢', mood: 'scream' },
    ],
    highStreak: [
      { text: 'Ồ giữ được {streak} ngày luôn cơ à? Để coi mai có lặn mất tăm không nha 😼', mood: 'smug' },
      { text: '{streak} ngày liên tiếp rồi! Quất nốt {xpLeft} XP hôm nay cho tròn kèo sen!', mood: 'happy' },
    ],
    inProgress: [
      { text: 'Nồi súp mới lưng lửng, còn thiếu {xpLeft} XP. Đừng có bỏ dở giữa chừng nha 👀', mood: 'sideeye' },
      { text: 'Hehe đang trớn ngon, làm thêm 1 lượt Luyện nói cho Tây nó nể đi sen 😼', mood: 'smug' },
    ],
    poked: [
      { text: 'Chọt {catName} không lên band IELTS được đâu, bấm vô học đi sen 👀', mood: 'sideeye' },
      { text: 'Huh?! Tay rảnh quá ha? Rảnh thì qua lật 3 cái Flashcard giùm trẫm đi!', mood: 'huh' },
      { text: 'Chọt nữa đi... trẫm ổn mà... chỉ hơi tủi thân vì sen không chịu học thôi 👍😿', mood: 'crying_thumb' },
      { text: 'Hehe thích chọt mèo lắm đúng không? Mỗi cú chọt đóng học phí 5 XP nha 😼', mood: 'smug' },
      { text: 'BỎ CÁI TAY RA!! VÔ HỌC BÀI ĐI SEN ƠIIII!! 💢', mood: 'scream' },
      { text: 'Thôi chọt đi, trẫm hết sức ngăn cản cái sự lười này rồi... 😑', mood: 'deadpan' },
      { text: 'Hihi chọt đúng chỗ ngứa rồi, thưởng sen mood học bài cực sung nè ✨', mood: 'happy' },
    ],
  },

  savage: {
    goalReached: [
      { text: 'Huh?! Hôm nay trời sập hay sao mà sen cày hết nồi súp rồi?! 👑', mood: 'huh' },
      { text: 'Hehe cuối cùng cũng xong, tưởng sen định ủ mưu tới sang năm chứ 😼', mood: 'smug' },
      { text: 'Chăm đột xuất làm {catName} hơi nghi ngờ, nhưng mà... cũng đỉnh đấy! ✨', mood: 'happy' },
    ],
    lateNight: [
      { text: 'Giờ này mới mò vào học? Thấy bạn khoe IELTS 7.5 rồi mới hoảng đúng không? 👀', mood: 'sideeye' },
      { text: 'HỌC LẸ 1 BÀI RỒI ĐI NGỦ CHO TRẪM NGỦ VỚI!! 💢🌙', mood: 'scream' },
    ],
    streakZero: [
      { text: 'STREAK 0 NGÀY!! Mấy con cá khô còn chăm phơi nắng hơn sen học bài đấy!! 💢', mood: 'scream' },
      { text: 'Không sao đâu... mất streak thôi mà... tương lai nói tiếng Anh mượt để kiếp sau 👍😿', mood: 'crying_thumb' },
    ],
    zeroToday: [
      { text: 'App tải về để ngắm mèo cho đẹp màn hình hay để học tiếng Anh vậy sen? 👀', mood: 'sideeye' },
      { text: '0 XP. Hết cứu. Trẫm nhìn mà mất niềm tin vào nhân loại luôn đó 😑', mood: 'deadpan' },
      { text: 'DẬY HỌC BÀI NGAY!! ĐỊNH HỌC TIẾNG ANH BẰNG TÂM LINH HẢ?! 💢', mood: 'scream' },
      { text: 'Trình {level} mà lười cỡ này thì 3 năm nữa vẫn "I am fine thank you, and you?" nha 😼', mood: 'smug' },
    ],
    dueVocab: [
      { text: '{due} TỪ VỰNG SẮP HÓA THẠCH RỒI!! NÃO CÁ VÀNG THÌ VÔ ÔN LẸ ĐI!! 💢', mood: 'scream' },
      { text: 'Lưu cho cố {due} từ xong để trưng cho đẹp kho hả? Hợp lý ghê ha 👀', mood: 'sideeye' },
    ],
    highStreak: [
      { text: 'Giữ {streak} ngày cũng ra gì đấy, nhưng còn thiếu {xpLeft} XP — đừng hòng chuồn! 😼', mood: 'smug' },
      { text: 'CÒN {xpLeft} XP NỮA MÀ ĐỊNH TẮT APP HẢ SEN?! 💢', mood: 'scream' },
    ],
    inProgress: [
      { text: 'Nồi súp chín một nửa, sen định cho trẫm ăn súp sống chắc? Học nốt {xpLeft} XP đi 👀', mood: 'sideeye' },
      { text: 'Mới được tí XP đã thở hồng hộc... ổn mà... cố thêm xíu nữa đi 👍😿', mood: 'crying_thumb' },
    ],
    poked: [
      { text: 'BỎ TAY RA! CHỌT 100 LẦN CŨNG KHÔNG TĂNG ĐƯỢC 0.5 BAND ĐÂU!! 💢', mood: 'scream' },
      { text: 'Tay nhanh hơn não là có thật — bấm học thì chậm mà chọt mèo thì lẹ ghê 👀', mood: 'sideeye' },
      { text: 'Huh?! Rảnh cỡ này mà lúc nào cũng than "em bận lắm không có thời gian học"??', mood: 'huh' },
      { text: 'Chọt nữa trẫm đổi tên app thành "Lười English" bây giờ nha 😼', mood: 'smug' },
      { text: 'Cứ chọt đi... trẫm quen bị sen bỏ bê việc học rồi... ổn mà 👍😿', mood: 'crying_thumb' },
      { text: 'Mặt trẫm giống đang vui lắm hả? Đi học đi sen... 😑', mood: 'deadpan' },
    ],
  },
};

export const MOOD_DIRECT_QUIPS: Record<CatMood, string> = {
  sideeye: 'Ủa nhìn gì mà nhìn? Hôm nay đã đụng vô bài tiếng Anh nào chưa đó sen 👀',
  crying_thumb: 'Không sao đâu sen... quên từ vựng có 5 lần thôi mà... trẫm ổn mà... 👍😿',
  huh: 'Huh?! Từ này hôm qua mới học mà hôm nay nhìn như chữ người ngoài hành tinh á?!',
  smug: 'Hehe để coi đợt này sen giữ được chuỗi học mấy ngày trước khi sủi nha 😼',
  scream: 'HỌC BÀI ĐI SEN ƠIIII!! NỒI SÚP SẮP NGUỘI TỚI NƠI RỒI ĐÂY NÀY!! 💢',
  deadpan: 'Thôi khỏi giải thích, trẫm biết thừa sen vừa lướt điện thoại quên giờ học... 😑',
  happy: 'Happy happy happy~ Sen chăm học thế này trẫm nấu hẳn 2 bát súp thưởng luôn! ✨🍲',
};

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
      { text: 'Không sao đâu sen, sai câu này mới nhớ dai nè! 👍😿', mood: 'crying_thumb' },
      { text: 'Suýt trúng rồi! Đọc giải thích xíu là hiểu liền nha sen~', mood: 'huh' },
      { text: 'Bình tĩnh nha, {catName} vẫn tin sen làm được câu sau! 🍲', mood: 'happy' },
    ],
    quizCombo: [
      { text: 'Đúng liên tiếp {extra} câu rồi, sen giỏi quá đi mất! ✨', mood: 'happy' },
      { text: 'Phong độ đỉnh cao luôn, {catName} vỗ tay rào rào nè 🐾', mood: 'smug' },
    ],
    quizFinishHigh: [
      { text: 'Hoàn thành xuất sắc ({extra})! Thưởng sen bát súp nóng nè 🍲✨', mood: 'happy' },
      { text: 'Đỉnh quá sen ơi, {catName} tự hào muốn xỉu luôn! 👑', mood: 'smug' },
    ],
    quizFinishLow: [
      { text: 'Xong bài rồi ({extra}), lần sau ôn lại xíu là lên điểm ngay 👍😿', mood: 'crying_thumb' },
      { text: 'Quan trọng là sen đã hoàn thành tới cuối, giỏi rồi nè! 🌿', mood: 'happy' },
    ],
    flashcardHard: [
      { text: 'Từ "{extra}" hơi khó nhớ ha, lát nữa mình gặp lại nó nha 👍😿', mood: 'crying_thumb' },
      { text: 'Không sao, lặp lại vài lần là não sen thuộc làu à!', mood: 'huh' },
    ],
    flashcardGood: [
      { text: 'Nhớ ổn từ "{extra}" rồi đó sen, tiến bộ ghê! ✨', mood: 'happy' },
    ],
    flashcardEasy: [
      { text: 'Thuộc làu "{extra}" luôn! Sen siêu quá đi 🐾✨', mood: 'happy' },
      { text: 'Quá dễ với sen luôn ha, {catName} nể ghê 😼', mood: 'smug' },
    ],
    pronunciationPass: [
      { text: 'Phát âm "{extra}" chuẩn quá trời, nghe êm tai ghê! ✨', mood: 'happy' },
      { text: 'Đọc rõ ràng xịn sò luôn, tiếp tục phát huy nha sen! 🎙️', mood: 'smug' },
    ],
    pronunciationFail: [
      { text: 'Gần chuẩn từ "{extra}" rồi! Nghe loa mẫu rồi thử lại 1 nhịp nha 👍😿', mood: 'crying_thumb' },
      { text: 'Hơi lệch nhẹ xíu thôi, đọc chậm rõ âm cuối là chuẩn liền!', mood: 'huh' },
    ],
  },

  sassy: {
    quizWrong: [
      { text: 'Ủa khoan... bấm lụi đúng không sen? Nhìn đáp án kìa 👀', mood: 'sideeye' },
      { text: 'Sai rồi... nhưng không sao... trẫm quen rồi... 👍😿', mood: 'crying_thumb' },
      { text: 'Huh?! Câu dễ vậy mà sen cũng chọn trượt được luôn á?!', mood: 'huh' },
      { text: 'Á à, tay nhanh hơn não rồi nha sen 😑', mood: 'deadpan' },
      { text: 'SAI RỒI SEN ƠI!! ĐỌC KỸ ĐỀ LẠI GIÙM TRẪM CÁI!! 💢', mood: 'scream' },
    ],
    quizCombo: [
      { text: 'Huh?! Đúng liền {extra} câu thật luôn?! Hôm nay ăn gì mà tỉnh táo thế? 🔥', mood: 'huh' },
      { text: 'Hehe chuỗi {extra} câu đúng, cũng ra gì đấy sen 😼', mood: 'smug' },
      { text: 'Happy happy happy~ {extra} câu liên tiếp không trượt phát nào! ✨', mood: 'happy' },
    ],
    quizFinishHigh: [
      { text: 'Ối giời ơi {extra}! Nay sen nhập hồn giáo sư tiếng Anh à?! 👑', mood: 'huh' },
      { text: 'Chấm {extra} — đỡ ngáo hơn hôm qua hẳn 2 bậc luôn đó 😼', mood: 'smug' },
      { text: 'Happy happy happy~ Đạt {extra}, xứng đáng tô súp full topping! 🍲', mood: 'happy' },
    ],
    quizFinishLow: [
      { text: 'Kết quả {extra}... ổn mà... không sao đâu... 👍😿', mood: 'crying_thumb' },
      { text: 'Điểm {extra} hơi mong manh nha sen, đọc lại phần giải thích đi 👀', mood: 'sideeye' },
    ],
    flashcardHard: [
      { text: 'Huh?! Từ "{extra}" mới nhìn hôm qua mà nay lại quên sạch?!', mood: 'huh' },
      { text: 'Não cá vàng reset từ "{extra}" rồi hả sen... ổn mà... 👍😿', mood: 'crying_thumb' },
      { text: 'Lại quên "{extra}" nữa? Thôi để 10 phút sau trẫm hỏi lại 👀', mood: 'sideeye' },
    ],
    flashcardGood: [
      { text: 'Hehe nhớ được "{extra}" rồi, đỡ mất mặt với trẫm nha 😼', mood: 'smug' },
    ],
    flashcardEasy: [
      { text: 'Ủa "{extra}" dễ thiệt hay bấm đại cho lẹ đó sen? 👀', mood: 'sideeye' },
      { text: 'Hehe thuộc làu "{extra}" luôn, mai gặp Tây nhớ xài nha! ✨', mood: 'happy' },
    ],
    pronunciationPass: [
      { text: 'Ồ phát âm "{extra}" xịn nha, nghe như bản xứ luôn đó 😼✨', mood: 'smug' },
      { text: 'Happy happy happy~ Đọc "{extra}" mượt không cấn chỗ nào! 🎙️', mood: 'happy' },
    ],
    pronunciationFail: [
      { text: 'Huh?! Sen vừa đọc "{extra}" thành tiếng hành tinh nào vậy?!', mood: 'huh' },
      { text: 'Phát âm "{extra}" hơi lạ nha... nghe lại loa rồi đọc lại đi sen 👀', mood: 'sideeye' },
      { text: 'Gần giống "{extra}" rồi... chắc tầm 30%... thử lại nha 👍😿', mood: 'crying_thumb' },
    ],
  },

  savage: {
    quizWrong: [
      { text: 'SAI BÉT!! CHỌN BẰNG TÂM LINH HẢ SEN ƠIIII?! 💢', mood: 'scream' },
      { text: 'Hết cứu... đáp án rõ mồn một mà vẫn chọn lệch được 😑', mood: 'deadpan' },
      { text: 'Ủa mắt để trang trí hay gì mà chọn câu đó vậy sen? 👀', mood: 'sideeye' },
      { text: 'Không sao đâu... chỉ là mất hết niềm tin vào nhân loại thôi 👍😿', mood: 'crying_thumb' },
    ],
    quizCombo: [
      { text: 'Huh?! Đúng liền {extra} câu?! Sen có đang lén tra Google không đấy?!', mood: 'huh' },
      { text: 'Ghê nha, {extra} câu liên tiếp — đừng có gáy sớm câu sau toang đó 😼', mood: 'smug' },
    ],
    quizFinishHigh: [
      { text: 'Trời sập à?! Làm tận {extra} luôn?! Thôi trẫm nể sen 1 ngày! 👑', mood: 'huh' },
      { text: 'Được {extra} cũng tạm gọi là thoát kiếp ngáo rồi đấy 😼', mood: 'smug' },
    ],
    quizFinishLow: [
      { text: 'ĐIỂM {extra}!! ĐỊNH BẮT TRẪM ĐỘI QUẦN THAY SEN HẢ?! 💢', mood: 'scream' },
      { text: 'Điểm {extra}... thôi khỏi nói nhiều, làm lại 1 vòng cho tỉnh ngủ đi 😑', mood: 'deadpan' },
    ],
    flashcardHard: [
      { text: 'QUÊN "{extra}" NỮA RỒI!! NÃO ĐỂ ĐỰNG TRÀ SỮA HẢ SEN?! 💢', mood: 'scream' },
      { text: 'Học "{extra}" 8 lần vẫn quên... thôi ổn mà... kiếp sau nhớ 👍😿', mood: 'crying_thumb' },
    ],
    flashcardGood: [
      { text: 'Nhớ sương sương "{extra}" cũng tạm, mai quên là tới công chuyện nha 😼', mood: 'smug' },
    ],
    flashcardEasy: [
      { text: 'Chắc chắn thuộc "{extra}" chưa hay bấm "Quá dễ" cho oai? 👀', mood: 'sideeye' },
      { text: 'Ghê đấy, "{extra}" nuốt trọn luôn! Tiếp tục đừng lười! ✨', mood: 'happy' },
    ],
    pronunciationPass: [
      { text: 'Ồ đọc "{extra}" chuẩn bất ngờ luôn, không uổng công trẫm gắt! 😼', mood: 'smug' },
      { text: 'Huh?! Phát âm "{extra}" mượt như Tây vậy?! Đúng người không đó?! ✨', mood: 'huh' },
    ],
    pronunciationFail: [
      { text: 'ĐỌC "{extra}" MÀ NGHE NHƯ ĐANG NIỆM CHÚ VẬY SEN ƠI!! 💢', mood: 'scream' },
      { text: 'Tây nghe sen đọc "{extra}" xong chắc cũng phải đứng hình 5 giây 👀', mood: 'sideeye' },
      { text: 'Hết cứu âm cuối của "{extra}" rồi... bấm loa nghe kỹ rồi đọc lại đi 😑', mood: 'deadpan' },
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
