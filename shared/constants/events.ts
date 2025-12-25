// Socket.io event names for real-time communication

export const SocketEvents = {
  // Connection events
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  ERROR: 'error',

  // Authentication
  AUTH: 'auth',
  AUTH_SUCCESS: 'auth:success',
  AUTH_ERROR: 'auth:error',

  // User presence
  USER_ONLINE: 'user:online',
  USER_OFFLINE: 'user:offline',
  USER_STATUS_CHANGE: 'user:status',
  USER_TYPING_START: 'user:typing:start',
  USER_TYPING_STOP: 'user:typing:stop',

  // Messages
  MESSAGE_NEW: 'message:new',
  MESSAGE_EDIT: 'message:edit',
  MESSAGE_DELETE: 'message:delete',
  MESSAGE_REACTION_ADD: 'message:reaction:add',
  MESSAGE_REACTION_REMOVE: 'message:reaction:remove',
  MESSAGE_READ: 'message:read',

  // Conversations
  CONVERSATION_CREATE: 'conversation:create',
  CONVERSATION_UPDATE: 'conversation:update',
  CONVERSATION_DELETE: 'conversation:delete',
  CONVERSATION_MEMBER_JOIN: 'conversation:member:join',
  CONVERSATION_MEMBER_LEAVE: 'conversation:member:leave',

  // Calls
  CALL_INITIATE: 'call:initiate',
  CALL_RING: 'call:ring',
  CALL_ACCEPT: 'call:accept',
  CALL_DECLINE: 'call:decline',
  CALL_END: 'call:end',
  CALL_SIGNAL: 'call:signal',
  CALL_PARTICIPANT_JOIN: 'call:participant:join',
  CALL_PARTICIPANT_LEAVE: 'call:participant:leave',
  CALL_MUTE: 'call:mute',
  CALL_UNMUTE: 'call:unmute',
  CALL_VIDEO_ON: 'call:video:on',
  CALL_VIDEO_OFF: 'call:video:off',
  CALL_SCREEN_SHARE_START: 'call:screenshare:start',
  CALL_SCREEN_SHARE_STOP: 'call:screenshare:stop',
  CALL_ROOM_JOIN: 'call:room:join',
  CALL_ROOM_PARTICIPANTS: 'call:room:participants',

  // Collaboration
  WHITEBOARD_DRAW: 'whiteboard:draw',
  WHITEBOARD_CLEAR: 'whiteboard:clear',
  CODE_EDITOR_CHANGE: 'code:change',
  CODE_EDITOR_CURSOR: 'code:cursor',
  DOCUMENT_CHANGE: 'document:change',
  DOCUMENT_CURSOR: 'document:cursor',

  // AI Features
  TRANSCRIPTION_UPDATE: 'transcription:update',
  TRANSLATION_REQUEST: 'translation:request',
  TRANSLATION_RESPONSE: 'translation:response'
} as const

export type SocketEventName = typeof SocketEvents[keyof typeof SocketEvents]
