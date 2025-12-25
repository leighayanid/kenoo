import { z } from 'zod'
import { generateMeetingSummary, summarizeMessages, isAIConfigured } from '~~/server/utils/ai'
import { getUserFromEvent } from '~~/server/utils/auth'

const summarizeSchema = z.object({
  type: z.enum(['meeting', 'messages']),
  content: z.union([
    z.string().min(1).max(50000), // For meeting transcription
    z.array(z.string()).min(1).max(100) // For message array
  ])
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
  const result = summarizeSchema.safeParse(body)

  if (!result.success) {
    throw createError({ statusCode: 400, message: result.error.errors[0].message })
  }

  const { type, content } = result.data

  try {
    if (type === 'meeting' && typeof content === 'string') {
      const summary = await generateMeetingSummary(content)
      return summary
    } else if (type === 'messages' && Array.isArray(content)) {
      const summary = await summarizeMessages(content)
      return { summary }
    }

    throw createError({ statusCode: 400, message: 'Invalid content type' })
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: error.message || 'Summarization failed'
    })
  }
})
