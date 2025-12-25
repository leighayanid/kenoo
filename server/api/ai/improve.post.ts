import { z } from 'zod'
import { adjustTone, improveWriting, isAIConfigured } from '~~/server/utils/ai'
import { getUserFromEvent } from '~~/server/utils/auth'

const improveSchema = z.object({
  text: z.string().min(1).max(5000),
  action: z.enum(['grammar', 'tone']),
  tone: z.enum(['formal', 'casual', 'friendly', 'professional']).optional()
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
  const result = improveSchema.safeParse(body)

  if (!result.success) {
    throw createError({ statusCode: 400, message: result.error.errors[0].message })
  }

  const { text, action, tone } = result.data

  try {
    let improved: string

    if (action === 'tone' && tone) {
      improved = await adjustTone(text, tone)
    } else {
      improved = await improveWriting(text)
    }

    return { improved, original: text }
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to improve text'
    })
  }
})
