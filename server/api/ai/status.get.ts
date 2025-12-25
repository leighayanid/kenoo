import { isAIConfigured } from '~~/server/utils/ai'

export default defineEventHandler(async () => {
  const status = isAIConfigured()

  return {
    configured: status.any,
    providers: {
      openai: status.openai,
      anthropic: status.anthropic
    },
    features: {
      transcription: status.openai, // Requires OpenAI Whisper
      translation: status.any,
      summarization: status.any,
      smartReplies: status.any,
      toneAdjustment: status.any
    }
  }
})
