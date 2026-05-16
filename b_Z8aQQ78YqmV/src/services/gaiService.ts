/**
 * GAI: Google AI (Gemini) — 예문 자동 생성
 * API 키: https://aistudio.google.com/apikey
 */

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const GEMINI_MODEL = import.meta.env.VITE_GEMINI_MODEL ?? 'gemini-2.0-flash'

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> }
  }>
  error?: { message?: string }
}

export async function generateExampleSentence(
  english: string,
  korean: string,
): Promise<string> {
  if (!GEMINI_API_KEY?.trim()) {
    throw new Error(
      'Gemini API 키가 없습니다. 프로젝트 루트 .env에 VITE_GEMINI_API_KEY를 설정해주세요.',
    )
  }

  const prompt = [
    'Write exactly one natural English example sentence.',
    `Use the English word "${english}" (Korean meaning: ${korean}).`,
    'Keep it short (under 20 words), suitable for language learners.',
    'Return only the sentence. No quotes, labels, or Korean translation.',
  ].join(' ')

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 128,
      },
    }),
  })

  const data = (await response.json()) as GeminiResponse

  if (!response.ok) {
    throw new Error(data.error?.message ?? '예문 생성 API 호출에 실패했습니다.')
  }

  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
  if (!raw) {
    throw new Error('예문을 생성하지 못했습니다.')
  }

  return raw.replace(/^["'`]+|["'`]+$/g, '').trim()
}
