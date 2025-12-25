import type { Conversation, Message, TypingIndicator } from '~~/shared/types'

interface ChatState {
  conversations: Conversation[]
  activeConversationId: string | null
  messages: Record<string, Message[]>
  typingIndicators: TypingIndicator[]
  isLoadingConversations: boolean
  isLoadingMessages: boolean
}

export const useChatStore = defineStore('chat', {
  state: (): ChatState => ({
    conversations: [],
    activeConversationId: null,
    messages: {},
    typingIndicators: [],
    isLoadingConversations: false,
    isLoadingMessages: false
  }),

  getters: {
    activeConversation: (state) => {
      return state.conversations.find(c => c.id === state.activeConversationId)
    },

    activeMessages: (state) => {
      if (!state.activeConversationId) return []
      return state.messages[state.activeConversationId] || []
    },

    sortedConversations: (state) => {
      return [...state.conversations].sort((a, b) => {
        const aTime = a.lastMessage?.createdAt || a.updatedAt
        const bTime = b.lastMessage?.createdAt || b.updatedAt
        return new Date(bTime).getTime() - new Date(aTime).getTime()
      })
    },

    unreadCount: (state) => {
      return state.conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0)
    },

    getTypingUsers: (state) => (conversationId: string) => {
      return state.typingIndicators.filter(t => t.conversationId === conversationId)
    }
  },

  actions: {
    async fetchConversations() {
      this.isLoadingConversations = true

      try {
        const authStore = useAuthStore()
        const { data } = await useFetch<Conversation[]>('/api/messages/conversations', {
          headers: {
            Authorization: `Bearer ${authStore.accessToken}`
          }
        })

        if (data.value) {
          this.conversations = data.value
        }
      } finally {
        this.isLoadingConversations = false
      }
    },

    async fetchMessages(conversationId: string, before?: string) {
      this.isLoadingMessages = true

      try {
        const authStore = useAuthStore()
        const { data } = await useFetch<Message[]>(`/api/messages/${conversationId}`, {
          headers: {
            Authorization: `Bearer ${authStore.accessToken}`
          },
          query: before ? { before } : undefined
        })

        if (data.value) {
          if (before) {
            // Prepend older messages
            this.messages[conversationId] = [
              ...data.value,
              ...(this.messages[conversationId] || [])
            ]
          } else {
            this.messages[conversationId] = data.value
          }
        }
      } finally {
        this.isLoadingMessages = false
      }
    },

    async sendMessage(conversationId: string, content: string, contentType: Message['contentType'] = 'TEXT') {
      const authStore = useAuthStore()
      const { data, error } = await useFetch<Message>('/api/messages/send', {
        method: 'POST',
        body: {
          conversationId,
          content,
          contentType
        },
        headers: {
          Authorization: `Bearer ${authStore.accessToken}`
        }
      })

      if (error.value) {
        throw new Error(error.value.data?.message || 'Failed to send message')
      }

      if (data.value) {
        this.addMessage(conversationId, data.value)
      }

      return data.value
    },

    async createConversation(type: Conversation['type'], memberIds: string[], name?: string) {
      const authStore = useAuthStore()
      const { data, error } = await useFetch<Conversation>('/api/messages/conversations', {
        method: 'POST',
        body: {
          type,
          memberIds,
          name
        },
        headers: {
          Authorization: `Bearer ${authStore.accessToken}`
        }
      })

      if (error.value) {
        throw new Error(error.value.data?.message || 'Failed to create conversation')
      }

      if (data.value) {
        this.conversations.unshift(data.value)
        return data.value
      }
    },

    setActiveConversation(conversationId: string | null) {
      this.activeConversationId = conversationId

      if (conversationId && !this.messages[conversationId]) {
        this.fetchMessages(conversationId)
      }

      // Mark as read
      if (conversationId) {
        const conversation = this.conversations.find(c => c.id === conversationId)
        if (conversation) {
          conversation.unreadCount = 0
        }
      }
    },

    addMessage(conversationId: string, message: Message) {
      if (!this.messages[conversationId]) {
        this.messages[conversationId] = []
      }

      // Check if message already exists
      const exists = this.messages[conversationId].some(m => m.id === message.id)
      if (!exists) {
        this.messages[conversationId].push(message)
      }

      // Update conversation's last message
      const conversation = this.conversations.find(c => c.id === conversationId)
      if (conversation) {
        conversation.lastMessage = message
        conversation.updatedAt = message.createdAt

        // Increment unread if not active conversation
        const authStore = useAuthStore()
        if (conversationId !== this.activeConversationId && message.senderId !== authStore.currentUserId) {
          conversation.unreadCount = (conversation.unreadCount || 0) + 1
        }
      }
    },

    updateMessage(conversationId: string, messageId: string, updates: Partial<Message>) {
      const messages = this.messages[conversationId]
      if (messages) {
        const index = messages.findIndex(m => m.id === messageId)
        if (index !== -1) {
          messages[index] = { ...messages[index], ...updates }
        }
      }
    },

    deleteMessage(conversationId: string, messageId: string) {
      const messages = this.messages[conversationId]
      if (messages) {
        const index = messages.findIndex(m => m.id === messageId)
        if (index !== -1) {
          messages[index].isDeleted = true
          messages[index].content = ''
        }
      }
    },

    setTyping(indicator: TypingIndicator) {
      const existingIndex = this.typingIndicators.findIndex(
        t => t.conversationId === indicator.conversationId && t.userId === indicator.userId
      )

      if (existingIndex !== -1) {
        this.typingIndicators[existingIndex] = indicator
      } else {
        this.typingIndicators.push(indicator)
      }

      // Auto-remove after timeout
      setTimeout(() => {
        this.removeTyping(indicator.conversationId, indicator.userId)
      }, 3000)
    },

    removeTyping(conversationId: string, userId: string) {
      this.typingIndicators = this.typingIndicators.filter(
        t => !(t.conversationId === conversationId && t.userId === userId)
      )
    }
  }
})
