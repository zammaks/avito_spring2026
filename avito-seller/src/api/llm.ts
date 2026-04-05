import type { Item } from '../types'

const PROVIDER = import.meta.env.VITE_LLM_PROVIDER || 'ollama'
const OLLAMA_BASE = import.meta.env.VITE_OLLAMA_BASE_URL || 'http://localhost:11434'
const OLLAMA_MODEL = import.meta.env.VITE_OLLAMA_MODEL || 'llama3'
const LLM_API_URL = import.meta.env.VITE_LLM_API_URL || ''
const LLM_API_KEY = import.meta.env.VITE_LLM_API_KEY || ''
const LLM_MODEL = import.meta.env.VITE_LLM_MODEL || 'grok-beta'

function buildItemContext(item: Partial<Item>): string {
  const parts = [
    `Категория: ${item.category}`,
    `Название: ${item.title}`,
    `Цена: ${item.price} руб.`,
    item.description ? `Описание: ${item.description}` : 'Описание: не заполнено',
  ]
  if (item.params) {
    parts.push(`Характеристики: ${JSON.stringify(item.params, null, 2)}`)
  }
  return parts.join('\n')
}

async function callOllama(prompt: string, signal?: AbortSignal): Promise<string> {
  const res = await fetch(`${OLLAMA_BASE}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: OLLAMA_MODEL, prompt, stream: false }),
    signal,
  })
  if (!res.ok) throw new Error(`Ollama error: ${res.status}`)
  const data = await res.json()
  return data.response || ''
}

async function callOpenAICompat(
  prompt: string,
  systemPrompt: string,
  signal?: AbortSignal
): Promise<string> {
  const res = await fetch(LLM_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LLM_API_KEY}`,
    },
    body: JSON.stringify({
      model: LLM_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      max_tokens: 1000,
    }),
    signal,
  })
  if (!res.ok) throw new Error(`LLM API error: ${res.status}`)
  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}

async function callLLM(
  userPrompt: string,
  systemPrompt: string,
  signal?: AbortSignal
): Promise<string> {
  if (PROVIDER === 'ollama') {
    return callOllama(`${systemPrompt}\n\n${userPrompt}`, signal)
  }
  return callOpenAICompat(userPrompt, systemPrompt, signal)
}

export async function generateDescription(
  item: Partial<Item>,
  signal?: AbortSignal
): Promise<string> {
  const context = buildItemContext(item)
  const system =
    'Ты помощник для продавцов на маркетплейсе. Отвечай только на русском языке. Пиши только текст описания, без вступлений и пояснений.'
  const prompt = `На основе данных объявления составь привлекательное описание для покупателей. Описание должно быть информативным, дружелюбным, 3-5 предложений.\n\n${context}`
  return callLLM(prompt, system, signal)
}

export async function improveDescription(
  item: Partial<Item>,
  signal?: AbortSignal
): Promise<string> {
  const context = buildItemContext(item)
  const system =
    'Ты помощник для продавцов на маркетплейсе. Отвечай только на русском языке. Пиши только улучшенный текст описания, без вступлений и пояснений.'
  const prompt = `Улучши описание объявления, сделай его более привлекательным и информативным для покупателей. Оставь основные факты, но улучши стиль и добавь убедительности.\n\n${context}`
  return callLLM(prompt, system, signal)
}

export async function getMarketPrice(
  item: Partial<Item>,
  signal?: AbortSignal
): Promise<string> {
  const context = buildItemContext(item)
  const system =
    'Ты помощник для продавцов на маркетплейсе. Отвечай только на русском языке. Давай конкретные числа и краткое обоснование.'
  const prompt = `Оцени рыночную стоимость товара на основе данных объявления. Укажи рекомендуемую цену или диапазон цен в рублях и кратко объясни почему.\n\n${context}`
  return callLLM(prompt, system, signal)
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export async function chatWithAI(
  messages: ChatMessage[],
  item: Partial<Item>,
  signal?: AbortSignal
): Promise<string> {
  const context = buildItemContext(item)
  const system = `Ты AI-ассистент, помогающий продавцу улучшить объявление на маркетплейсе. Отвечай только на русском языке. Контекст объявления:\n\n${context}`

  if (PROVIDER === 'ollama') {
    const history = messages.map((m) => `${m.role === 'user' ? 'Пользователь' : 'Ассистент'}: ${m.content}`).join('\n')
    const prompt = `${system}\n\nИстория:\n${history}\n\nАссистент:`
    return callOllama(prompt, signal)
  }

  const res = await fetch(LLM_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LLM_API_KEY}`,
    },
    body: JSON.stringify({
      model: LLM_MODEL,
      messages: [
        { role: 'system', content: system },
        ...messages,
      ],
      max_tokens: 1000,
    }),
    signal,
  })
  if (!res.ok) throw new Error(`LLM API error: ${res.status}`)
  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}
