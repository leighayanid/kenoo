/**
 * AI Composable - Frontend interface for AI features
 */

interface AIStatus {
  configured: boolean
  providers: {
    openai: boolean
    anthropic: boolean
  }
  features: {
    transcription: boolean
    translation: boolean
    summarization: boolean
    smartReplies: boolean
    toneAdjustment: boolean
  }
}

export function useAI() {
  const authStore = useAuthStore()

  const status = ref<AIStatus | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Check AI status
  async function checkStatus(): Promise<AIStatus> {
    const { data } = await useFetch<AIStatus>('/api/ai/status')
    if (data.value) {
      status.value = data.value
    }
    return data.value!
  }

  // Translate text
  async function translate(
    text: string,
    targetLanguage: string,
    sourceLanguage?: string
  ): Promise<string> {
    isLoading.value = true
    error.value = null

    try {
      const { data, error: fetchError } = await useFetch<{ translation: string }>('/api/ai/translate', {
        method: 'POST',
        body: { text, targetLanguage, sourceLanguage },
        headers: { Authorization: `Bearer ${authStore.accessToken}` }
      })

      if (fetchError.value) {
        throw new Error(fetchError.value.data?.message || 'Translation failed')
      }

      return data.value?.translation || ''
    } catch (e: any) {
      error.value = e.message
      throw e
    } finally {
      isLoading.value = false
    }
  }

  // Get smart reply suggestions
  async function getSmartReplies(
    messages: { role: 'user' | 'assistant'; content: string }[],
    count: number = 3
  ): Promise<string[]> {
    isLoading.value = true
    error.value = null

    try {
      const { data, error: fetchError } = await useFetch<{ replies: string[] }>('/api/ai/smart-reply', {
        method: 'POST',
        body: { messages, count },
        headers: { Authorization: `Bearer ${authStore.accessToken}` }
      })

      if (fetchError.value) {
        throw new Error(fetchError.value.data?.message || 'Failed to get smart replies')
      }

      return data.value?.replies || []
    } catch (e: any) {
      error.value = e.message
      throw e
    } finally {
      isLoading.value = false
    }
  }

  // Summarize messages or meeting
  async function summarize(
    type: 'meeting' | 'messages',
    content: string | string[]
  ): Promise<{ summary: string; actionItems?: string[]; keyTopics?: string[] }> {
    isLoading.value = true
    error.value = null

    try {
      const { data, error: fetchError } = await useFetch('/api/ai/summarize', {
        method: 'POST',
        body: { type, content },
        headers: { Authorization: `Bearer ${authStore.accessToken}` }
      })

      if (fetchError.value) {
        throw new Error(fetchError.value.data?.message || 'Summarization failed')
      }

      return data.value as any
    } catch (e: any) {
      error.value = e.message
      throw e
    } finally {
      isLoading.value = false
    }
  }

  // Improve writing (grammar or tone)
  async function improveWriting(
    text: string,
    action: 'grammar' | 'tone',
    tone?: 'formal' | 'casual' | 'friendly' | 'professional'
  ): Promise<string> {
    isLoading.value = true
    error.value = null

    try {
      const { data, error: fetchError } = await useFetch<{ improved: string }>('/api/ai/improve', {
        method: 'POST',
        body: { text, action, tone },
        headers: { Authorization: `Bearer ${authStore.accessToken}` }
      })

      if (fetchError.value) {
        throw new Error(fetchError.value.data?.message || 'Failed to improve text')
      }

      return data.value?.improved || text
    } catch (e: any) {
      error.value = e.message
      throw e
    } finally {
      isLoading.value = false
    }
  }

  // Transcribe audio
  async function transcribe(audioBlob: Blob, language?: string): Promise<string> {
    isLoading.value = true
    error.value = null

    try {
      const formData = new FormData()
      formData.append('audio', audioBlob)
      if (language) {
        formData.append('language', language)
      }

      const response = await fetch('/api/ai/transcribe', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authStore.accessToken}`
        },
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Transcription failed')
      }

      const data = await response.json()
      return data.transcription
    } catch (e: any) {
      error.value = e.message
      throw e
    } finally {
      isLoading.value = false
    }
  }

  // Initialize status check
  onMounted(() => {
    checkStatus()
  })

  return {
    status: readonly(status),
    isLoading: readonly(isLoading),
    error: readonly(error),
    checkStatus,
    translate,
    getSmartReplies,
    summarize,
    improveWriting,
    transcribe
  }
}
