import { z } from 'zod'
import { translateText, isAIConfigured } from '~~/server/utils/ai'
import { getUserFromEvent } from '~~/server/utils/auth'

const translateSchema = z.object({
  text: z.string().min(1).max(5000),
  targetLanguage: z.string().min(2).max(10),
  sourceLanguage: z.string().min(2).max(10).optional()
})

export default defineEventHandler(async (event) => {
  const user = await getUserFromEvent(event)
  if (!user) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }

  const { any } = isAIConfigured()
  if (!any) {
    throw createError({ statusCode: 503, message: 'AI service not configured' })
  }

  const body = await readBody(event)
  const result = translateSchema.safeParse(body)

  if (!result.success) {
    throw createError({ statusCode: 400, message: result.error.errors[0].message })
  }

  const { text, targetLanguage, sourceLanguage } = result.data

  try {
    const translation = await translateText(text, targetLanguage, sourceLanguage)
    return { translation, targetLanguage, sourceLanguage }
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: error.message || 'Translation failed'
    })
  }
})
