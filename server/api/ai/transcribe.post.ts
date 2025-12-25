import { transcribeAudio, isAIConfigured } from '~~/server/utils/ai'
import { getUserFromEvent } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await getUserFromEvent(event)
  if (!user) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }

  const { openai } = isAIConfigured()
  if (!openai) {
    throw createError({ statusCode: 503, message: 'Transcription service not configured (requires OpenAI API key)' })
  }

  // Get audio from multipart form data
  const formData = await readMultipartFormData(event)
  const audioFile = formData?.find(f => f.name === 'audio')

  if (!audioFile?.data) {
    throw createError({ statusCode: 400, message: 'Audio file is required' })
  }

  const language = formData?.find(f => f.name === 'language')?.data?.toString()

  try {
    const transcription = await transcribeAudio(audioFile.data, language)
    return { transcription }
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: error.message || 'Transcription failed'
    })
  }
})
