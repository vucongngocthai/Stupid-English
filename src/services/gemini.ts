import { GoogleGenAI, ThinkingLevel, Type, type GenerateContentConfig } from '@google/genai';
import { getLevelMeta, type ModelOption } from '../constants/learning';
import type {
  CatSassLevel,
  CEFRLevel,
  GrammarQuestion,
  GrammarTopic,
  ImageVocabResult,
  PronunciationFeedback,
  QuizQuestion,
  SpeakingMessage,
  SpeakingScenario,
  VocabCard,
  WritingEvaluation,
  WritingMode,
} from '../types';

function catRoastPromptRule(catName?: string, sassLevel: CatSassLevel = 'sassy'): string {
  const name = catName?.trim() || 'Mèo Ngáo';
  const antiCringe =
    'Sound completely natural like a real modern Vietnamese person — NEVER use cheesy roleplay clichés ("meo meo", "sen ơi", "trẫm", "nồi súp", "Happy happy") and NEVER yell in ALL-CAPS or spam exclamation marks/emojis.';
  if (sassLevel === 'gentle') {
    return `"catRoastVi": 1 short, genuinely warm & calm Vietnamese sentence (<=18 words) from a gentle study-buddy cat named "${name}" encouraging the learner sincerely (xưng "mình/bạn"). ${antiCringe}`;
  }
  if (sassLevel === 'savage') {
    return `"catRoastVi": 1 short, ice-cold deadpan sarcastic Vietnamese comment (<=18 words — "xéo sắc, mỉa mai tinh tế, nói ít đau nhiều", witty & cutting about their exact mistake/score, never abusive) from a sharp-tongued cat named "${name}". ${antiCringe}`;
  }
  return `"catRoastVi": 1 short, dry, witty Vietnamese banter line (<=18 words, playful deadpan teasing like a close friend reacting to what the learner just said/wrote) from a cheeky cat named "${name}". ${antiCringe}`;
}

function createClient(apiKey: string): GoogleGenAI {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    throw new Error('Bạn chưa nhập Gemini API Key. Hãy vào Cài đặt để thêm key nhé!');
  }
  return new GoogleGenAI({ apiKey: trimmed });
}

type FastThinkingStrategy = 'budget-0' | 'level-low' | 'default';
const modelThinkingStrategyCache = new Map<string, FastThinkingStrategy>();

/**
 * Call Gemini with minimal/disabled hidden thinking tokens by default so UI replies
 * take ~1–2s instead of 10–15s, while auto-adapting if a model requires LOW/default thinking.
 */
async function generateContentFast(
  ai: GoogleGenAI,
  model: string,
  contents: Parameters<GoogleGenAI['models']['generateContent']>[0]['contents'],
  config?: GenerateContentConfig,
) {
  if (model.toLowerCase().includes('pro')) {
    return ai.models.generateContent({ model, contents, config });
  }

  const cached = modelThinkingStrategyCache.get(model);
  const strategies: FastThinkingStrategy[] = cached
    ? [cached]
    : ['budget-0', 'level-low', 'default'];

  let lastErr: unknown;
  for (const strategy of strategies) {
    const thinkingConfig =
      strategy === 'budget-0'
        ? { thinkingBudget: 0 }
        : strategy === 'level-low'
          ? { thinkingLevel: ThinkingLevel.LOW }
          : undefined;

    try {
      const res = await ai.models.generateContent({
        model,
        contents,
        config: thinkingConfig ? { ...config, thinkingConfig } : config,
      });
      modelThinkingStrategyCache.set(model, strategy);
      return res;
    } catch (err) {
      lastErr = err;
      const msg = (err instanceof Error ? err.message : String(err ?? '')).toLowerCase();
      if (msg.includes('thinking') || msg.includes('budget') || msg.includes('400')) {
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

export function parseGeminiError(error: unknown): string {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : JSON.stringify(error ?? '');
  const lower = raw.toLowerCase();

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('invalid api key') ||
    lower.includes('api key expired') ||
    lower.includes('401') ||
    lower.includes('unauthenticated')
  ) {
    return 'API Key không hợp lệ hoặc đã hết hạn/bị thu hồi. Hãy tạo một API Key mới tại Google AI Studio và dán lại nhé.';
  }

  if (lower.includes('referer') || lower.includes('referrer') || lower.includes('api_key_http_referrer_blocked')) {
    return 'API Key này đang bị giới hạn tên miền (HTTP Referrer) trong Google Cloud. Hãy vào Google AI Studio tạo key mới không khóa tên miền.';
  }

  if (lower.includes('403') || lower.includes('permission_denied')) {
    return `API Key chưa được cấp quyền truy cập Gemini API (${raw.slice(0, 120)}). Hãy thử tạo API Key mới ở Project mới trong Google AI Studio.`;
  }

  if (
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit')
  ) {
    return 'API Key đã chạm giới hạn lượt gọi miễn phí (Lỗi 429). Vui lòng đợi khoảng 30–60 giây rồi thử lại, hoặc chọn dòng Flash-Lite trong Cài đặt.';
  }

  if (lower.includes('404') || lower.includes('not_found') || lower.includes('is not found')) {
    return 'Model AI này chưa được kích hoạt hoặc đã ngừng hỗ trợ trên API Key của bạn. Bấm "Kiểm tra kết nối" để tự động tìm model khả dụng nhé!';
  }

  if (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('network') ||
    lower.includes('offline') ||
    lower.includes('load failed')
  ) {
    return 'Không thể kết nối đến máy chủ Gemini. Hãy kiểm tra lại mạng Wi-Fi / 4G hoặc tắt VPN/AdBlock nếu đang bật.';
  }

  if (lower.includes('safety') || lower.includes('blocked')) {
    return 'Nội dung vừa gửi bị bộ lọc an toàn của AI chặn. Hãy thử diễn đạt lại câu khác nhé.';
  }

  if (lower.includes('json')) {
    return 'AI trả về định dạng chưa chuẩn ở lượt này. Bạn bấm thử lại một lần nữa nhé!';
  }

  return raw ? `Đã xảy ra lỗi từ Gemini: ${raw.slice(0, 200)}` : 'Đã xảy ra lỗi không xác định. Vui lòng thử lại.';
}

function safeJsonParse<T>(text: string | undefined): T {
  if (!text) {
    throw new Error('Phản hồi từ Gemini bị trống. Vui lòng thử lại.');
  }
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}

interface GoogleModelListItem {
  name: string;
  displayName?: string;
  description?: string;
  supportedGenerationMethods?: string[];
}

function scoreDiscoveredModel(id: string): number {
  const lower = id.toLowerCase();
  // Penalize specialized non-general-chat models
  if (
    lower.includes('tts') ||
    lower.includes('image') ||
    lower.includes('live') ||
    lower.includes('audio') ||
    lower.includes('robotics') ||
    lower.includes('computer-use') ||
    lower.includes('customtools') ||
    lower.includes('deep-research') ||
    lower.includes('nano-banana')
  ) {
    return -100;
  }

  let score = 0;
  if (lower.includes('flash')) score += 50;
  if (lower.includes('hydrogen')) score += 45;
  if (lower.includes('lite')) score -= 5; // Prefer standard flash over flash-lite slightly for quality
  if (lower.includes('3.8')) score += 38;
  else if (lower.includes('3.7')) score += 37;
  else if (lower.includes('3.6')) score += 36;
  else if (lower.includes('3.5')) score += 35;
  else if (lower.includes('gemini-3')) score += 32;
  else if (lower.includes('gemini-4')) score += 30;
  else if (lower.includes('2.5')) score += 25;
  else if (lower.includes('2.0')) score += 10;

  if (lower.includes('exp') || lower.includes('preview')) score -= 3;
  return score;
}

/**
 * Fetch the live list of generateContent-capable models directly from Google for this API Key
 */
export async function fetchLiveGeminiModels(apiKey: string): Promise<ModelOption[]> {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    throw new Error('Bạn chưa nhập Gemini API Key.');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(trimmed)}&pageSize=100`;
  const res = await fetch(url);
  const data = (await res.json()) as {
    models?: GoogleModelListItem[];
    error?: { code?: number; message?: string; status?: string };
  };

  if (!res.ok || data.error) {
    const errMsg = data.error?.message || `HTTP ${res.status}`;
    const errStatus = data.error?.status || '';
    throw new Error(`${res.status} ${errStatus}: ${errMsg}`);
  }

  const usable = (data.models ?? [])
    .filter((m) => {
      const methods = m.supportedGenerationMethods ?? [];
      if (!methods.includes('generateContent')) return false;
      const id = m.name.replace(/^models\//, '').toLowerCase();
      if (!id.includes('gemini')) return false;
      return scoreDiscoveredModel(id) > -50;
    })
    .map((m) => {
      const id = m.name.replace(/^models\//, '');
      return {
        id,
        label: m.displayName ? `${m.displayName} (${id})` : id,
        description: m.description?.slice(0, 90) || 'Model khả dụng từ API Key của bạn',
      };
    });

  usable.sort((a, b) => scoreDiscoveredModel(b.id) - scoreDiscoveredModel(a.id));
  return usable;
}

/**
 * 1. Validate user API Key + auto-discover live working model if selected model isn't available
 */
export async function testApiConnection(
  apiKey: string,
  model: string,
): Promise<{
  ok: boolean;
  message: string;
  fallbackModel?: string;
  discoveredModels?: ModelOption[];
}> {
  const tryGenerate = async (targetModel: string) => {
    const ai = createClient(apiKey);
    const response = await generateContentFast(
      ai,
      targetModel,
      'Reply with strictly one word: OK',
      {
        maxOutputTokens: 64,
        temperature: 0,
      },
    );
    return Boolean(response.text);
  };

  let discoveredModels: ModelOption[] = [];
  try {
    discoveredModels = await fetchLiveGeminiModels(apiKey);
  } catch (listErr) {
    // If listing models fails with auth/network error, surface the real cause immediately
    return {
      ok: false,
      message: parseGeminiError(listErr),
    };
  }

  // Build priority list: requested model first (if valid), then top discovered models
  const candidateIds: string[] = [];
  const requestedIsAvailable =
    discoveredModels.length === 0 || discoveredModels.some((m) => m.id === model);
  if (requestedIsAvailable && model.trim()) {
    candidateIds.push(model.trim());
  }
  for (const m of discoveredModels) {
    if (!candidateIds.includes(m.id)) {
      candidateIds.push(m.id);
    }
    if (candidateIds.length >= 6) break;
  }

  let lastErr: unknown = null;
  for (const candidate of candidateIds) {
    try {
      const ok = await tryGenerate(candidate);
      if (ok) {
        const switched = candidate !== model.trim();
        return {
          ok: true,
          fallbackModel: switched ? candidate : undefined,
          discoveredModels,
          message: switched
            ? `Đã tự động chọn model khả dụng "${candidate}" và kết nối thành công! Sẵn sàng học ngay.`
            : `Kết nối thành công với ${candidate}! Sẵn sàng học ngay.`,
        };
      }
    } catch (err) {
      lastErr = err;
    }
  }

  if (lastErr) {
    return {
      ok: false,
      discoveredModels,
      message: parseGeminiError(lastErr),
    };
  }

  return {
    ok: false,
    discoveredModels,
    message:
      'API Key hợp lệ nhưng chưa có model tạo văn bản nào đang bật cho dự án này. Hãy thử tạo lại Key mới tại Google AI Studio.',
  };
}

export interface SpeakingStartResponse {
  aiReply: string;
  aiReplyVi: string;
  replyHints: string[];
  suggestedWords: string[];
}

/**
 * 4. Start Speaking Roleplay Session
 */
export async function startSpeakingScenario(
  apiKey: string,
  model: string,
  level: CEFRLevel,
  scenario: SpeakingScenario,
): Promise<SpeakingStartResponse> {
  try {
    const ai = createClient(apiKey);
    const levelMeta = getLevelMeta(level);
    const response = await generateContentFast(
      ai,
      model,
      `Start an interactive English speaking roleplay.
Learner Level: ${level} — ${levelMeta.guidanceEn}
Your Role: ${scenario.roleAi}
Scenario Context: ${scenario.contextEn}

Rules:
- Greet naturally in character in 1-2 short sentences tailored strictly to ${level}.
- Provide a natural Vietnamese translation (aiReplyVi).
- Provide 2 short English reply ideas (replyHints) suitable for ${level} so the user can respond easily.
- Provide 1-2 useful English words/phrases from your greeting (suggestedWords).`,
      {
        responseMimeType: 'application/json',
        temperature: 0.8,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            aiReply: { type: Type.STRING },
            aiReplyVi: { type: Type.STRING },
            replyHints: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedWords: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['aiReply', 'aiReplyVi', 'replyHints', 'suggestedWords'],
        },
      },
    );

    return safeJsonParse<SpeakingStartResponse>(response.text);
  } catch (err) {
    throw new Error(parseGeminiError(err));
  }
}

export interface SpeakingTextTurnResponse {
  aiReply: string;
  aiReplyVi: string;
  naturalRewrite: string;
  isAlreadyNatural: boolean;
  explanationVi: string;
  suggestedWords: string[];
  replyHints: string[];
  catRoastVi: string;
}

function formatHistory(history: SpeakingMessage[]): string {
  return history
    .slice(-8)
    .map((m) => `${m.sender === 'ai' ? 'AI' : 'User'}: ${m.text}`)
    .join('\n');
}

/**
 * 5. Speaking Roleplay Turn (Text or Web Speech API transcript)
 */
export async function speakingTurnText(
  apiKey: string,
  model: string,
  level: CEFRLevel,
  scenario: SpeakingScenario,
  history: SpeakingMessage[],
  userText: string,
  catPersona?: { catName?: string; sassLevel?: CatSassLevel },
): Promise<SpeakingTextTurnResponse> {
  try {
    const ai = createClient(apiKey);
    const levelMeta = getLevelMeta(level);

    const response = await generateContentFast(
      ai,
      model,
      `You are roleplaying as ${scenario.roleAi}.
Scenario: ${scenario.contextEn}
Learner CEFR Level: ${level} (${levelMeta.guidanceEn})

Recent conversation:
${formatHistory(history)}
User just said: "${userText}"

Tasks:
1. Continue the roleplay naturally in 1-3 sentences calibrated strictly to CEFR ${level} (aiReply) + Vietnamese translation (aiReplyVi).
2. Analyze what the User just said:
   - If it has grammar/wording errors or sounds slightly unnatural, provide a more natural version appropriate for ${level} in "naturalRewrite" and set "isAlreadyNatural" to false.
   - If it is already very natural and accurate, polish it gently or keep it and set "isAlreadyNatural" to true.
   - Give a concise, warm 1-2 sentence explanation in Vietnamese ("explanationVi").
3. Extract 2-3 useful English words/phrases from your reply or the natural rewrite ("suggestedWords") so the user can save them to flashcards.
4. Suggest 2 short English follow-up ideas the learner could say next ("replyHints").
5. ${catRoastPromptRule(catPersona?.catName, catPersona?.sassLevel)}`,
      {
        responseMimeType: 'application/json',
        temperature: 0.7,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            aiReply: { type: Type.STRING },
            aiReplyVi: { type: Type.STRING },
            naturalRewrite: { type: Type.STRING },
            isAlreadyNatural: { type: Type.BOOLEAN },
            explanationVi: { type: Type.STRING },
            suggestedWords: { type: Type.ARRAY, items: { type: Type.STRING } },
            replyHints: { type: Type.ARRAY, items: { type: Type.STRING } },
            catRoastVi: { type: Type.STRING },
          },
          required: [
            'aiReply',
            'aiReplyVi',
            'naturalRewrite',
            'isAlreadyNatural',
            'explanationVi',
            'suggestedWords',
            'replyHints',
            'catRoastVi',
          ],
        },
      },
    );

    return safeJsonParse<SpeakingTextTurnResponse>(response.text);
  } catch (err) {
    throw new Error(parseGeminiError(err));
  }
}

export interface SpeakingAudioTurnResponse extends SpeakingTextTurnResponse {
  userTranscript: string;
  pronunciation: PronunciationFeedback;
}

/**
 * 6. Multimodal Speaking Turn (Direct Audio -> Pronunciation, Intonation & Roleplay Reply!)
 */
export async function speakingTurnAudio(
  apiKey: string,
  model: string,
  level: CEFRLevel,
  scenario: SpeakingScenario,
  history: SpeakingMessage[],
  audioBase64: string,
  mimeType: string,
  replyHints?: string[],
  catPersona?: { catName?: string; sassLevel?: CatSassLevel },
): Promise<SpeakingAudioTurnResponse> {
  try {
    const ai = createClient(apiKey);
    const levelMeta = getLevelMeta(level);
    const hintsLine = replyHints?.length
      ? `Suggested reply hints visible to the learner: ${replyHints.map((h) => `"${h}"`).join(' | ')}`
      : '';

    const promptText = `Listen VERY carefully to the Vietnamese learner's English audio recording in this roleplay.
Your Role: ${scenario.roleAi}
Scenario: ${scenario.contextEn}
Learner CEFR Level: ${level} (${levelMeta.guidanceEn})
${hintsLine}

Recent conversation:
${formatHistory(history)}

Critical transcription & coaching rules:
1. Transcribe accurately what the user said in English ("userTranscript"):
   - The speaker is a Vietnamese learner of English. Expect typical Vietnamese-accented English features (soft/dropped ending consonants like -s/-ed/-t/-d/-k, th -> t/d, r/l, s/sh, or flat intonation).
   - Use the conversation context and suggested hints to accurately disambiguate slightly mispronounced English words instead of hallucinating unrelated words.
   - Only write "(Không nghe rõ âm thanh)" if the clip is genuinely silent or pure noise.
2. Evaluate their spoken delivery thoroughly ("pronunciation"):
   - "score": 0 to 100 realistic pronunciation & intonation score calibrated for ${level}.
   - "intonationRating": one short Vietnamese label like "Tự nhiên", "Khá tốt", or "Cần lên xuống giọng thêm".
   - "fluencyRating": one short Vietnamese label like "Trôi chảy", "Khá mượt", or "Còn ngập ngừng".
   - "commentVi": concise, encouraging Vietnamese coaching on pronunciation, word stress, ending sounds (-s/-ed), and rhythm.
   - "grammarLevel", "vocabLevel", "coherenceLevel", "pronunciationLevel": realistic CEFR tag ("A1"|"A2"|"B1"|"B2"|"C1"|"C2") for each of the 4 criteria based on this turn.
   - "mispronouncedWords": up to 4 specific words from their userTranscript that could sound clearer (with exact word from userTranscript, IPA, short Vietnamese tip, and "severity": "warning" for slightly unclear/dropped ending or "error" for clearly mispronounced). Empty array if great.
3. Continue the roleplay naturally in 1-3 sentences calibrated to ${level} ("aiReply") + Vietnamese translation ("aiReplyVi").
4. Suggest a more natural phrasing for what they said ("naturalRewrite", "isAlreadyNatural", "explanationVi").
5. Provide 2-3 useful "suggestedWords" and 2 short "replyHints".
6. ${catRoastPromptRule(catPersona?.catName, catPersona?.sassLevel)}`;

    const response = await generateContentFast(
      ai,
      model,
      [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType: mimeType || 'audio/webm',
                data: audioBase64,
              },
            },
            { text: promptText },
          ],
        },
      ],
      {
        responseMimeType: 'application/json',
        temperature: 0.6,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            userTranscript: { type: Type.STRING },
            pronunciation: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.INTEGER },
                intonationRating: { type: Type.STRING },
                fluencyRating: { type: Type.STRING },
                commentVi: { type: Type.STRING },
                grammarLevel: { type: Type.STRING, enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] },
                vocabLevel: { type: Type.STRING, enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] },
                coherenceLevel: { type: Type.STRING, enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] },
                pronunciationLevel: {
                  type: Type.STRING,
                  enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
                },
                mispronouncedWords: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      word: { type: Type.STRING },
                      ipa: { type: Type.STRING },
                      tipVi: { type: Type.STRING },
                      severity: { type: Type.STRING, enum: ['warning', 'error'] },
                    },
                    required: ['word', 'ipa', 'tipVi', 'severity'],
                  },
                },
              },
              required: [
                'score',
                'intonationRating',
                'fluencyRating',
                'commentVi',
                'grammarLevel',
                'vocabLevel',
                'coherenceLevel',
                'pronunciationLevel',
                'mispronouncedWords',
              ],
            },
            aiReply: { type: Type.STRING },
            aiReplyVi: { type: Type.STRING },
            naturalRewrite: { type: Type.STRING },
            isAlreadyNatural: { type: Type.BOOLEAN },
            explanationVi: { type: Type.STRING },
            suggestedWords: { type: Type.ARRAY, items: { type: Type.STRING } },
            replyHints: { type: Type.ARRAY, items: { type: Type.STRING } },
            catRoastVi: { type: Type.STRING },
          },
          required: [
            'userTranscript',
            'pronunciation',
            'aiReply',
            'aiReplyVi',
            'naturalRewrite',
            'isAlreadyNatural',
            'explanationVi',
            'suggestedWords',
            'replyHints',
            'catRoastVi',
          ],
        },
      },
    );

    return safeJsonParse<SpeakingAudioTurnResponse>(response.text);
  } catch (err) {
    throw new Error(parseGeminiError(err));
  }
}

/**
 * 7. Generate a Writing Prompt tailored to CEFR Level & Mode
 */
export async function generateWritingPrompt(
  apiKey: string,
  model: string,
  level: CEFRLevel,
  mode: WritingMode,
): Promise<{ topicEn: string; guidanceVi: string; suggestedWordCount: string }> {
  try {
    const ai = createClient(apiKey);
    const levelMeta = getLevelMeta(level);
    const modeLabel =
      mode === 'ielts'
        ? 'IELTS Writing Task 2 or Task 1 mini-prompt'
        : mode === 'academic'
          ? 'Academic paragraph or mini-essay prompt'
          : 'Everyday practical communication (message, short story, email, diary)';

    const response = await generateContentFast(
      ai,
      model,
      `Generate one engaging English writing prompt for a Vietnamese learner.
Learner Level: ${level} (${levelMeta.guidanceEn})
Writing Mode: ${modeLabel}
Return a clear topic in English, a helpful Vietnamese tip/outline, and a realistic target word count (e.g. "60–100 từ").`,
      {
        responseMimeType: 'application/json',
        temperature: 0.9,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topicEn: { type: Type.STRING },
            guidanceVi: { type: Type.STRING },
            suggestedWordCount: { type: Type.STRING },
          },
          required: ['topicEn', 'guidanceVi', 'suggestedWordCount'],
        },
      },
    );

    return safeJsonParse<{ topicEn: string; guidanceVi: string; suggestedWordCount: string }>(response.text);
  } catch (err) {
    throw new Error(parseGeminiError(err));
  }
}

/**
 * 8. Writing Coach Evaluation & Band-Upgraded Rewrite with Highlighted Segments
 */
export async function evaluateWriting(
  apiKey: string,
  model: string,
  level: CEFRLevel,
  mode: WritingMode,
  text: string,
  catPersona?: { catName?: string; sassLevel?: CatSassLevel },
): Promise<Omit<WritingEvaluation, 'id' | 'createdAt' | 'mode' | 'level' | 'originalText'>> {
  try {
    const ai = createClient(apiKey);
    const levelMeta = getLevelMeta(level);
    const modeInstructions =
      mode === 'ielts'
        ? 'Evaluate strictly using IELTS Writing criteria (Task Response, Coherence & Cohesion, Lexical Resource, Grammatical Range). Format "estimatedScore" as "Band X.X" (e.g. "Band 6.5") and upgrade the rewrite to at least 1.0–1.5 Bands higher.'
        : mode === 'academic'
          ? 'Evaluate for academic register, precision, formal cohesion, and clarity. Format "estimatedScore" as "XX/100" and upgrade the rewrite to polished academic English.'
          : 'Evaluate for natural everyday communication, tone, clarity, and idiomatic flow. Format "estimatedScore" as "XX/100" and upgrade the rewrite to sound super natural like a native speaker.';

    const response = await generateContentFast(
      ai,
      model,
      `You are an expert English Writing Coach for Vietnamese learners.
Learner Current Level: ${level} (${levelMeta.guidanceEn})
Mode: ${mode} — ${modeInstructions}

Learner's English text:
"""
${text}
"""

Requirements:
1. Give an honest "estimatedScore", a 0-100 "numericScore", and "cefrEstimate" (A1-C2).
2. Write "summaryVi" (concise Vietnamese overall evaluation) and 2-3 "strengthsVi".
3. List concrete grammar, spelling, word choice, or cohesion issues in "errors" (original snippet, corrected snippet, Vietnamese category type like "Ngữ pháp" / "Từ vựng" / "Diễn đạt", and clear Vietnamese explanation).
4. Rewrite the entire text into a noticeably stronger, higher-band version ("upgradedFullText").
5. IMPORTANT: Break that EXACT upgraded text into ordered "upgradedSegments" so that joining all segment.text values reproduces the upgraded passage smoothly (include normal spaces/punctuation!). Mark segments that were upgraded or elevated with "improved": true and a short Vietnamese "noteVi" explaining why it's better; keep unchanged/connecting parts with "improved": false.
6. Extract 3-5 valuable upgraded words/collocations from the upgraded text into "suggestedWords".
7. ${catRoastPromptRule(catPersona?.catName, catPersona?.sassLevel)}`,
      {
        responseMimeType: 'application/json',
        temperature: 0.4,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimatedScore: { type: Type.STRING },
            numericScore: { type: Type.INTEGER },
            cefrEstimate: {
              type: Type.STRING,
              enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
            },
            summaryVi: { type: Type.STRING },
            strengthsVi: { type: Type.ARRAY, items: { type: Type.STRING } },
            errors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING },
                  correction: { type: Type.STRING },
                  type: { type: Type.STRING },
                  explanationVi: { type: Type.STRING },
                },
                required: ['original', 'correction', 'type', 'explanationVi'],
              },
            },
            upgradedSegments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  improved: { type: Type.BOOLEAN },
                  noteVi: { type: Type.STRING },
                },
                required: ['text', 'improved'],
              },
            },
            upgradedFullText: { type: Type.STRING },
            suggestedWords: { type: Type.ARRAY, items: { type: Type.STRING } },
            catRoastVi: { type: Type.STRING },
          },
          required: [
            'estimatedScore',
            'numericScore',
            'cefrEstimate',
            'summaryVi',
            'strengthsVi',
            'errors',
            'upgradedSegments',
            'upgradedFullText',
            'suggestedWords',
            'catRoastVi',
          ],
        },
      },
    );

    return safeJsonParse<Omit<WritingEvaluation, 'id' | 'createdAt' | 'mode' | 'level' | 'originalText'>>(
      response.text,
    );
  } catch (err) {
    throw new Error(parseGeminiError(err));
  }
}

export interface EnrichedVocabData {
  word: string;
  partOfSpeech: string;
  ipa: string;
  meaningVi: string;
  exampleEn: string;
  exampleVi: string;
}

/**
 * 9. Auto-enrich Vocabulary Card with IPA, Vietnamese Meaning & Contextual Example
 */
export async function enrichVocabulary(
  apiKey: string,
  model: string,
  level: CEFRLevel,
  word: string,
  contextSentence?: string,
): Promise<EnrichedVocabData> {
  try {
    const ai = createClient(apiKey);
    const levelMeta = getLevelMeta(level);
    const response = await generateContentFast(
      ai,
      model,
      `Enrich this English word or expression for a Vietnamese learner's flashcard.
Word/Phrase: "${word.trim()}"
Learner Level: ${level} (${levelMeta.guidanceEn})
${contextSentence ? `Context where the user saw it: "${contextSentence}"` : ''}

Return:
- "word": properly capitalized/normalized English word or phrase
- "partOfSpeech": e.g., "noun", "verb", "adjective", "phrasal verb", "idiom"
- "ipa": accurate US/UK IPA transcription inside slashes, e.g., /ˈkɒn.fɪ.dənt/
- "meaningVi": concise, accurate Vietnamese meaning (matching the context if provided)
- "exampleEn": one vivid, natural English example sentence calibrated to CEFR ${level}
- "exampleVi": natural Vietnamese translation of the example sentence`,
      {
        responseMimeType: 'application/json',
        temperature: 0.3,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING },
            partOfSpeech: { type: Type.STRING },
            ipa: { type: Type.STRING },
            meaningVi: { type: Type.STRING },
            exampleEn: { type: Type.STRING },
            exampleVi: { type: Type.STRING },
          },
          required: ['word', 'partOfSpeech', 'ipa', 'meaningVi', 'exampleEn', 'exampleVi'],
        },
      },
    );

    return safeJsonParse<EnrichedVocabData>(response.text);
  } catch (err) {
    throw new Error(parseGeminiError(err));
  }
}

/**
 * 10. Generate 5-question AI Vocabulary Quiz (Multiple-Choice & Fill-in-the-Blank)
 */
export async function generateVocabQuiz(
  apiKey: string,
  model: string,
  level: CEFRLevel,
  cards: VocabCard[],
): Promise<QuizQuestion[]> {
  try {
    const ai = createClient(apiKey);
    const levelMeta = getLevelMeta(level);
    const wordList = cards
      .slice(0, 15)
      .map((c) => `${c.word} (${c.meaningVi})`)
      .join('; ');

    const response = await generateContentFast(
      ai,
      model,
      `Create a fun, engaging 5-question English vocabulary quiz for a Vietnamese learner.
Learner Level: ${level} (${levelMeta.guidanceEn})
Target Vocabulary Deck: ${wordList || `High-utility everyday ${level} vocabulary`}

Rules:
- Mix both "multiple-choice" (meaning/synonym/usage) and "fill-blank" (sentence with "_____" where the learner chooses the best word).
- Base as many questions as possible directly on the Target Vocabulary Deck; if fewer than 5 words exist in the deck, test those words in varied contexts and supplement with level-${level} collocations.
- Every question MUST have exactly 4 distinct options (without A/B/C/D prefixes), correctIndex (0-3), targetWord, optional short Vietnamese context hint (contextVi), and a clear Vietnamese explanation (explanationVi).`,
      {
        responseMimeType: 'application/json',
        temperature: 0.7,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  type: {
                    type: Type.STRING,
                    enum: ['multiple-choice', 'fill-blank'],
                  },
                  prompt: { type: Type.STRING },
                  contextVi: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanationVi: { type: Type.STRING },
                  targetWord: { type: Type.STRING },
                },
                required: ['id', 'type', 'prompt', 'options', 'correctIndex', 'explanationVi', 'targetWord'],
              },
            },
          },
          required: ['questions'],
        },
      },
    );

    const parsed = safeJsonParse<{ questions: QuizQuestion[] }>(response.text);
    if (!parsed.questions?.length) {
      throw new Error('Không thể tạo câu hỏi bài tập lúc này.');
    }
    return parsed.questions.slice(0, 5);
  } catch (err) {
    throw new Error(parseGeminiError(err));
  }
}

/**
 * 11. Generate 5-question AI Grammar Practice for a specific Grammar Topic
 */
export async function generateGrammarQuiz(
  apiKey: string,
  model: string,
  level: CEFRLevel,
  topic: GrammarTopic,
): Promise<GrammarQuestion[]> {
  try {
    const ai = createClient(apiKey);
    const levelMeta = getLevelMeta(level);

    const response = await generateContentFast(
      ai,
      model,
      `Create a crisp, high-value 5-question English grammar practice quiz for a Vietnamese learner.
Target Grammar Topic: ${topic.titleEn} (${topic.titleVi}) — Target level ${topic.level}
Learner Current Level: ${level} (${levelMeta.guidanceEn})
Common Vietnamese trap to test at least once: "${topic.commonMistake.wrong}" -> "${topic.commonMistake.right}"

Rules:
- Include 3 "multiple-choice" fill-in-the-blank sentences (with "_____") and 2 "find-error" questions asking "Chọn câu đúng ngữ pháp nhất:" (where 3 options have realistic learner mistakes and 1 is fully correct).
- Each question MUST have exactly 4 distinct options (no A/B/C/D prefix), correctIndex (0-3), and a short, clear Vietnamese explanation (explanationVi).`,
      {
        responseMimeType: 'application/json',
        temperature: 0.7,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  type: {
                    type: Type.STRING,
                    enum: ['multiple-choice', 'find-error'],
                  },
                  prompt: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanationVi: { type: Type.STRING },
                },
                required: ['id', 'type', 'prompt', 'options', 'correctIndex', 'explanationVi'],
              },
            },
          },
          required: ['questions'],
        },
      },
    );

    const parsed = safeJsonParse<{ questions: GrammarQuestion[] }>(response.text);
    if (!parsed.questions?.length) {
      throw new Error('Không tạo được bài tập ngữ pháp lúc này.');
    }
    return parsed.questions.slice(0, 5);
  } catch (err) {
    throw new Error(parseGeminiError(err));
  }
}

/**
 * 12. Ask quick follow-up question about a Grammar Topic (concise, low-token)
 */
export async function askGrammarCoach(
  apiKey: string,
  model: string,
  level: CEFRLevel,
  topic: GrammarTopic,
  question: string,
): Promise<string> {
  try {
    const ai = createClient(apiKey);
    const response = await generateContentFast(
      ai,
      model,
      `You are a friendly, witty Vietnamese English tutor ("Stupid English").
Grammar Topic: ${topic.titleEn} (${topic.titleVi})
Learner Level: ${level}
Learner's question: "${question.trim()}"

Answer in Vietnamese in 3–5 concise sentences with 1–2 clear English examples. Use clean Markdown (**bold** for key phrases and "- " for bullet examples, never nest asterisks). Keep it direct, easy to understand, and practical (no fluff).`,
      {
        temperature: 0.5,
        maxOutputTokens: 450,
      },
    );

    if (!response.text?.trim()) {
      throw new Error('Gia sư AI chưa trả về câu trả lời. Bạn thử hỏi lại nhé!');
    }
    return response.text.trim();
  } catch (err) {
    throw new Error(parseGeminiError(err));
  }
}

/**
 * 13. Multimodal Vision: Extract 5-8 ready-to-save vocabulary cards from an image in ONE single call
 */
export async function extractVocabFromImage(
  apiKey: string,
  model: string,
  level: CEFRLevel,
  imageBase64: string,
  mimeType: string,
): Promise<ImageVocabResult> {
  try {
    const ai = createClient(apiKey);
    const levelMeta = getLevelMeta(level);

    const promptText = `Analyze this image to help a Vietnamese learner build practical English vocabulary.
Learner CEFR Level: ${level} (${levelMeta.guidanceEn})

Tasks:
1. Write a natural 1-sentence English description of what is in the image ("sceneSummaryEn") and its Vietnamese translation ("sceneSummaryVi").
2. Extract 5 to 8 of the MOST useful English words, collocations, or phrases visible in or directly describing this image (objects, food items, actions, textures/adjectives, or key English terms if it's a menu/book/sign).
3. Calibrate word usefulness to CEFR ${level} (not overly trivial if level is B2+, clear everyday essentials if A1–A2).
4. For EACH item, provide complete flashcard fields so the app can save them immediately with zero extra API calls:
   - "word": normalized English word or phrase
   - "partOfSpeech": e.g., "noun", "verb", "adjective", "phrase"
   - "ipa": accurate IPA inside slashes
   - "meaningVi": accurate, natural Vietnamese meaning matching the image context
   - "exampleEn": 1 vivid English sentence referencing what is shown in the image
   - "exampleVi": Vietnamese translation of the example sentence`;

    const response = await generateContentFast(
      ai,
      model,
      [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType: mimeType || 'image/jpeg',
                data: imageBase64,
              },
            },
            { text: promptText },
          ],
        },
      ],
      {
        responseMimeType: 'application/json',
        temperature: 0.4,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sceneSummaryEn: { type: Type.STRING },
            sceneSummaryVi: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  partOfSpeech: { type: Type.STRING },
                  ipa: { type: Type.STRING },
                  meaningVi: { type: Type.STRING },
                  exampleEn: { type: Type.STRING },
                  exampleVi: { type: Type.STRING },
                },
                required: ['word', 'partOfSpeech', 'ipa', 'meaningVi', 'exampleEn', 'exampleVi'],
              },
            },
          },
          required: ['sceneSummaryEn', 'sceneSummaryVi', 'items'],
        },
      },
    );

    const parsed = safeJsonParse<ImageVocabResult>(response.text);
    if (!parsed.items?.length) {
      throw new Error('Không trích xuất được từ vựng nào từ ảnh này. Bạn thử chọn ảnh rõ nét hơn nhé!');
    }
    return {
      ...parsed,
      items: parsed.items.slice(0, 8),
    };
  } catch (err) {
    throw new Error(parseGeminiError(err));
  }
}

export interface WordPronunciationResult {
  score: number; // 0-100
  passed: boolean;
  heard: string;
  tipVi: string;
}

/**
 * 14. Lightweight Single-Word / Short-Phrase Pronunciation Check (for 3D Flashcards — works on iOS & Android!)
 */
export async function evaluateWordPronunciation(
  apiKey: string,
  model: string,
  targetWord: string,
  targetIpa: string,
  audioBase64: string,
  mimeType: string,
): Promise<WordPronunciationResult> {
  try {
    const ai = createClient(apiKey);
    const response = await generateContentFast(
      ai,
      model,
      [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType: mimeType || 'audio/webm',
                data: audioBase64,
              },
            },
            {
              text: `A Vietnamese learner is practicing pronouncing the English word/phrase "${targetWord}" (IPA: ${targetIpa}).
Listen carefully to the audio clip (stress, vowel quality, and ending consonants like -t, -d, -s, -k).
Return concise JSON:
- "score": 0 to 100
- "passed": true if score >= 72 and clearly recognizable as "${targetWord}", else false
- "heard": what English word/sound you actually heard (or "(Không nghe rõ)" if silent)
- "tipVi": ONE short, practical Vietnamese tip (max 20 words) on stress or ending sound.`,
            },
          ],
        },
      ],
      {
        responseMimeType: 'application/json',
        temperature: 0.2,
        maxOutputTokens: 160,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            passed: { type: Type.BOOLEAN },
            heard: { type: Type.STRING },
            tipVi: { type: Type.STRING },
          },
          required: ['score', 'passed', 'heard', 'tipVi'],
        },
      },
    );

    return safeJsonParse<WordPronunciationResult>(response.text);
  } catch (err) {
    throw new Error(parseGeminiError(err));
  }
}
