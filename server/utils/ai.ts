/**
 * AI Service - OpenAI & Anthropic Claude Integration
 *
 * Provides AI capabilities:
 * - Transcription (OpenAI Whisper)
 * - Translation (OpenAI/Claude)
 * - Meeting summaries (Claude)
 * - Smart replies (Claude)
 * - Message summarization (Claude)
 */

interface AIConfig {
  openaiApiKey?: string
  anthropicApiKey?: string
  aiProvider: 'openai' | 'anthropic' | 'auto'
  openaiModel: string
  anthropicModel: string
}

function getConfig(): AIConfig {
  const config = useRuntimeConfig()
  return {
    openaiApiKey: config.openaiApiKey,
    anthropicApiKey: config.anthropicApiKey,
    aiProvider: config.aiProvider as 'openai' | 'anthropic' | 'auto',
    openaiModel: config.openaiModel,
    anthropicModel: config.anthropicModel
  }
}

// ============================================
// ANTHROPIC CLAUDE
// ============================================

async function callClaude(prompt: string, systemPrompt?: string): Promise<string> {
  const config = getConfig()

  if (!config.anthropicApiKey) {
    throw new Error('Anthropic API key not configured')
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.anthropicApiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: config.anthropicModel,
      max_tokens: 4096,
      system: systemPrompt || 'You are a helpful assistant for a chat application called NexusChat.',
      messages: [
        { role: 'user', content: prompt }
      ]
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Claude API error: ${error}`)
  }

  const data = await response.json()
  return data.content[0].text
}

// ============================================
// OPENAI
// ============================================

async function callOpenAI(prompt: string, systemPrompt?: string): Promise<string> {
  const config = getConfig()

  if (!config.openaiApiKey) {
    throw new Error('OpenAI API key not configured')
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.openaiApiKey}`
    },
    body: JSON.stringify({
      model: config.openaiModel,
      messages: [
        { role: 'system', content: systemPrompt || 'You are a helpful assistant for a chat application.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 4096
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`OpenAI API error: ${error}`)
  }

  const data = await response.json()
  return data.choices[0].message.content
}

// ============================================
// TRANSCRIPTION (OpenAI Whisper)
// ============================================

export async function transcribeAudio(audioBuffer: Buffer, language?: string): Promise<string> {
  const config = getConfig()

  if (!config.openaiApiKey) {
    throw new Error('OpenAI API key required for transcription')
  }

  const formData = new FormData()
  formData.append('file', new Blob([audioBuffer]), 'audio.webm')
  formData.append('model', 'whisper-1')
  if (language) {
    formData.append('language', language)
  }

  const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.openaiApiKey}`
    },
    body: formData
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Whisper API error: ${error}`)
  }

  const data = await response.json()
  return data.text
}

// ============================================
// TRANSLATION
// ============================================

export async function translateText(
  text: string,
  targetLanguage: string,
  sourceLanguage?: string
): Promise<string> {
  const config = getConfig()

  const prompt = sourceLanguage
    ? `Translate the following text from ${sourceLanguage} to ${targetLanguage}. Only respond with the translation, nothing else.\n\nText: ${text}`
    : `Translate the following text to ${targetLanguage}. Only respond with the translation, nothing else.\n\nText: ${text}`

  // Prefer Claude for translation quality
  if (config.anthropicApiKey && (config.aiProvider === 'anthropic' || config.aiProvider === 'auto')) {
    return callClaude(prompt, 'You are a professional translator. Translate accurately while preserving tone and meaning.')
  }

  return callOpenAI(prompt, 'You are a professional translator. Translate accurately while preserving tone and meaning.')
}

// ============================================
// MEETING SUMMARIES
// ============================================

export async function generateMeetingSummary(transcription: string): Promise<{
  summary: string
  actionItems: string[]
  keyTopics: string[]
}> {
  const config = getConfig()

  const prompt = `Analyze this meeting transcription and provide:
1. A concise summary (2-3 paragraphs)
2. Action items mentioned (as a JSON array of strings)
3. Key topics discussed (as a JSON array of strings)

Respond in this exact JSON format:
{
  "summary": "...",
  "actionItems": ["...", "..."],
  "keyTopics": ["...", "..."]
}

Transcription:
${transcription}`

  const systemPrompt = 'You are an AI assistant that analyzes meeting transcriptions. Always respond with valid JSON.'

  let response: string

  // Prefer Claude for analysis quality
  if (config.anthropicApiKey && (config.aiProvider === 'anthropic' || config.aiProvider === 'auto')) {
    response = await callClaude(prompt, systemPrompt)
  } else {
    response = await callOpenAI(prompt, systemPrompt)
  }

  // Parse JSON response
  try {
    // Extract JSON from response (in case there's extra text)
    const jsonMatch = response.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    throw new Error('No JSON found in response')
  } catch {
    // Fallback if JSON parsing fails
    return {
      summary: response,
      actionItems: [],
      keyTopics: []
    }
  }
}

// ============================================
// SMART REPLIES
// ============================================

export async function generateSmartReplies(
  messages: { role: 'user' | 'assistant'; content: string }[],
  count: number = 3
): Promise<string[]> {
  const config = getConfig()

  const conversationContext = messages
    .slice(-10) // Last 10 messages for context
    .map(m => `${m.role === 'user' ? 'Them' : 'You'}: ${m.content}`)
    .join('\n')

  const prompt = `Based on this conversation, suggest ${count} short, natural reply options (1-2 sentences each).

Conversation:
${conversationContext}

Respond with a JSON array of ${count} suggested replies:
["reply1", "reply2", "reply3"]`

  const systemPrompt = 'You are helping generate natural, contextually appropriate reply suggestions for a chat app. Keep replies concise and conversational.'

  let response: string

  if (config.anthropicApiKey && (config.aiProvider === 'anthropic' || config.aiProvider === 'auto')) {
    response = await callClaude(prompt, systemPrompt)
  } else {
    response = await callOpenAI(prompt, systemPrompt)
  }

  try {
    const jsonMatch = response.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    return []
  } catch {
    return []
  }
}

// ============================================
// MESSAGE SUMMARIZATION
// ============================================

export async function summarizeMessages(messages: string[]): Promise<string> {
  const config = getConfig()

  const prompt = `Summarize the following conversation in 2-3 sentences, highlighting the main points:

${messages.join('\n')}`

  const systemPrompt = 'You are a helpful assistant that summarizes conversations concisely.'

  if (config.anthropicApiKey && (config.aiProvider === 'anthropic' || config.aiProvider === 'auto')) {
    return callClaude(prompt, systemPrompt)
  }

  return callOpenAI(prompt, systemPrompt)
}

// ============================================
// TONE ADJUSTMENT
// ============================================

export async function adjustTone(
  text: string,
  tone: 'formal' | 'casual' | 'friendly' | 'professional'
): Promise<string> {
  const config = getConfig()

  const toneDescriptions = {
    formal: 'formal and professional, suitable for business communication',
    casual: 'casual and relaxed, like talking to a friend',
    friendly: 'warm and friendly, approachable but respectful',
    professional: 'professional but not overly formal, balanced and clear'
  }

  const prompt = `Rewrite the following message to be ${toneDescriptions[tone]}. Keep the same meaning but adjust the tone. Only respond with the rewritten message.

Original: ${text}`

  if (config.anthropicApiKey && (config.aiProvider === 'anthropic' || config.aiProvider === 'auto')) {
    return callClaude(prompt)
  }

  return callOpenAI(prompt)
}

// ============================================
// GRAMMAR & CLARITY
// ============================================

export async function improveWriting(text: string): Promise<string> {
  const config = getConfig()

  const prompt = `Improve the grammar and clarity of this message while keeping the same meaning and tone. Only respond with the improved message.

Original: ${text}`

  if (config.anthropicApiKey && (config.aiProvider === 'anthropic' || config.aiProvider === 'auto')) {
    return callClaude(prompt)
  }

  return callOpenAI(prompt)
}

// ============================================
// CHECK AI AVAILABILITY
// ============================================

export function isAIConfigured(): { openai: boolean; anthropic: boolean; any: boolean } {
  const config = getConfig()
  const openai = !!config.openaiApiKey
  const anthropic = !!config.anthropicApiKey

  return {
    openai,
    anthropic,
    any: openai || anthropic
  }
}
