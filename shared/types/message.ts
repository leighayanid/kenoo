export type ContentType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'AUDIO' | 'FILE' | 'VOICE_MESSAGE' | 'STICKER' | 'GIF' | 'LOCATION' | 'CONTACT'

export type ConversationType = 'DIRECT' | 'GROUP' | 'CHANNEL'

export interface Message {
  id: string
  conversationId: string
  senderId: string
  content: string // Encrypted content
  contentType: ContentType
  replyToId: string | null
  isEdited: boolean
  isDeleted: boolean
  expiresAt: Date | null
  createdAt: Date
  updatedAt: Date
  sender?: {
    id: string
    username: string
    displayName: string | null
    avatar: string | null
  }
  reactions?: MessageReaction[]
  attachments?: Attachment[]
  replyTo?: Message | null
}

export interface MessageReaction {
  id: string
  messageId: string
  userId: string
  emoji: string
  createdAt: Date
}

export interface Attachment {
  id: string
  messageId: string
  type: 'IMAGE' | 'VIDEO' | 'AUDIO' | 'FILE'
  url: string
  filename: string
  size: number
  mimeType: string
  thumbnail: string | null
  width: number | null
  height: number | null
  duration: number | null // For audio/video in seconds
}

export interface Conversation {
  id: string
  type: ConversationType
  name: string | null
  description: string | null
  avatar: string | null
  isEncrypted: boolean
  autoDeleteMinutes: number | null
  createdAt: Date
  updatedAt: Date
  members?: ConversationMember[]
  lastMessage?: Message | null
  unreadCount?: number
}

export interface ConversationMember {
  id: string
  conversationId: string
  userId: string
  role: 'OWNER' | 'ADMIN' | 'MEMBER'
  nickname: string | null
  isMuted: boolean
  joinedAt: Date
  user?: {
    id: string
    username: string
    displayName: string | null
    avatar: string | null
    status: string
  }
}

export interface TypingIndicator {
  conversationId: string
  userId: string
  username: string
  timestamp: number
}
