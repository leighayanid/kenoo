import { io, Socket } from 'socket.io-client'
import { SocketEvents } from '~~/shared/constants'

let socket: Socket | null = null

export function useSocket() {
  const config = useRuntimeConfig()
  const authStore = useAuthStore()
  const chatStore = useChatStore()
  const callStore = useCallStore()
  const contactsStore = useContactsStore()

  const isConnected = ref(false)
  const connectionError = ref<string | null>(null)

  function connect() {
    if (socket?.connected) return

    // Socket.IO uses HTTP/HTTPS URLs (not ws://)
    const baseUrl = config.public.socketUrl || 'http://localhost:3000'

    socket = io(baseUrl, {
      auth: {
        token: authStore.accessToken
      },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    })

    // Connection events
    socket.on(SocketEvents.CONNECT, () => {
      isConnected.value = true
      connectionError.value = null
      console.log('Socket connected')
    })

    socket.on(SocketEvents.DISCONNECT, (reason) => {
      isConnected.value = false
      console.log('Socket disconnected:', reason)
    })

    socket.on(SocketEvents.ERROR, (error) => {
      connectionError.value = error.message
      console.error('Socket error:', error)
    })

    // Message events
    socket.on(SocketEvents.MESSAGE_NEW, (message) => {
      chatStore.addMessage(message.conversationId, message)
    })

    socket.on(SocketEvents.MESSAGE_EDIT, ({ conversationId, messageId, content }) => {
      chatStore.updateMessage(conversationId, messageId, { content, isEdited: true })
    })

    socket.on(SocketEvents.MESSAGE_DELETE, ({ conversationId, messageId }) => {
      chatStore.deleteMessage(conversationId, messageId)
    })

    // Typing events
    socket.on(SocketEvents.USER_TYPING_START, (indicator) => {
      chatStore.setTyping(indicator)
    })

    socket.on(SocketEvents.USER_TYPING_STOP, ({ conversationId, userId }) => {
      chatStore.removeTyping(conversationId, userId)
    })

    // Presence events
    socket.on(SocketEvents.USER_ONLINE, ({ userId }) => {
      contactsStore.updateContactStatus(userId, 'ONLINE')
    })

    socket.on(SocketEvents.USER_OFFLINE, ({ userId }) => {
      contactsStore.updateContactStatus(userId, 'OFFLINE')
    })

    socket.on(SocketEvents.USER_STATUS_CHANGE, ({ userId, status }) => {
      contactsStore.updateContactStatus(userId, status)
    })

    // Call events
    socket.on(SocketEvents.CALL_RING, (call) => {
      callStore.setIncomingCall(call)
    })

    socket.on(SocketEvents.CALL_SIGNAL, (signal) => {
      // Handle WebRTC signaling via useWebRTC
      const { handleSignal } = useWebRTC()
      handleSignal(signal)
    })

    socket.on(SocketEvents.CALL_PARTICIPANT_JOIN, (participant) => {
      callStore.addParticipant(participant)
    })

    socket.on(SocketEvents.CALL_PARTICIPANT_LEAVE, ({ participantId }) => {
      callStore.removeParticipant(participantId)
    })

    socket.on(SocketEvents.CALL_END, () => {
      callStore.endCall()
    })

    // AI events
    socket.on(SocketEvents.TRANSCRIPTION_UPDATE, ({ text }) => {
      callStore.addTranscription(text)
    })
  }

  function disconnect() {
    if (socket) {
      socket.disconnect()
      socket = null
      isConnected.value = false
    }
  }

  function emit(event: string, data?: any) {
    if (socket?.connected) {
      socket.emit(event, data)
    }
  }

  // Convenience methods
  function sendMessage(conversationId: string, content: string) {
    emit(SocketEvents.MESSAGE_NEW, { conversationId, content })
  }

  function startTyping(conversationId: string) {
    emit(SocketEvents.USER_TYPING_START, { conversationId })
  }

  function stopTyping(conversationId: string) {
    emit(SocketEvents.USER_TYPING_STOP, { conversationId })
  }

  function initiateCall(conversationId: string, type: 'VOICE' | 'VIDEO') {
    emit(SocketEvents.CALL_INITIATE, { conversationId, type })
  }

  function sendCallSignal(signal: any) {
    emit(SocketEvents.CALL_SIGNAL, signal)
  }

  // Auto-connect when authenticated
  watch(
    () => authStore.isAuthenticated,
    (isAuthenticated) => {
      if (isAuthenticated) {
        connect()
      } else {
        disconnect()
      }
    },
    { immediate: true }
  )

  // Cleanup on unmount
  onUnmounted(() => {
    // Don't disconnect on component unmount, only on logout
  })

  return {
    socket: readonly(socket),
    isConnected: readonly(isConnected),
    connectionError: readonly(connectionError),
    connect,
    disconnect,
    emit,
    sendMessage,
    startTyping,
    stopTyping,
    initiateCall,
    sendCallSignal
  }
}
