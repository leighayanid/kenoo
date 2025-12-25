export type UserStatus = 'ONLINE' | 'AWAY' | 'BUSY' | 'OFFLINE' | 'INVISIBLE'

export interface User {
  id: string
  email: string
  username: string
  displayName: string | null
  avatar: string | null
  status: UserStatus
  statusMessage: string | null
  publicKey: string
  lastSeen: Date | null
  createdAt: Date
}

export interface UserProfile extends Omit<User, 'publicKey'> {
  bio: string | null
  location: string | null
}

export interface Contact {
  id: string
  userId: string
  contactId: string
  nickname: string | null
  isFavorite: boolean
  isBlocked: boolean
  contact: UserProfile
  createdAt: Date
}

export interface Session {
  id: string
  userId: string
  deviceName: string
  deviceType: 'desktop' | 'mobile' | 'tablet' | 'web'
  ipAddress: string
  lastActive: Date
  createdAt: Date
}
