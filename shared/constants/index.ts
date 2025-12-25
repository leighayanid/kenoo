export * from './events'

export const APP_CONSTANTS = {
  MAX_GROUP_MEMBERS: 300,
  MAX_CALL_PARTICIPANTS: 50,
  MAX_MESSAGE_LENGTH: 10000,
  MAX_FILE_SIZE_MB: 100,
  MAX_ATTACHMENT_COUNT: 10,
  TYPING_TIMEOUT_MS: 3000,
  MESSAGE_FETCH_LIMIT: 50,
  SUPPORTED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  SUPPORTED_VIDEO_TYPES: ['video/mp4', 'video/webm', 'video/quicktime'],
  SUPPORTED_AUDIO_TYPES: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/webm']
} as const

export const ENCRYPTION_CONSTANTS = {
  KEY_SIZE: 256,
  NONCE_SIZE: 24,
  SALT_SIZE: 16,
  ITERATIONS: 100000
} as const
