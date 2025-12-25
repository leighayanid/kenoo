import { z } from 'zod'
import { generateSmartReplies, isAIConfigured } from '~~/server/utils/ai'
import { getUserFromEvent } from '~~/server/utils/auth'

const smartReplySchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string()
  })).min(1).max(50),
  count: z.number().min(1).max(5).optional().default(3)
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
  const result = smartReplySchema.safeParse(body)

  if (!result.success) {
    throw createError({ statusCode: 400, message: result.error.errors[0].message })
  }

  const { messages, count } = result.data

  try {
    const replies = await generateSmartReplies(messages, count)
    return { replies }
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to generate smart replies'
    })
  }
})
