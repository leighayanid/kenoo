export type CallType = 'VOICE' | 'VIDEO'
export type CallStatus = 'INITIATING' | 'RINGING' | 'CONNECTING' | 'ACTIVE' | 'ON_HOLD' | 'ENDED' | 'MISSED' | 'DECLINED' | 'FAILED'

export interface Call {
  id: string
  conversationId: string
  initiatorId: string
  type: CallType
  status: CallStatus
  isRecording: boolean
  startedAt: Date | null
  endedAt: Date | null
  duration: number | null // in seconds
  recordingUrl: string | null
  transcription: string | null // AI-generated
  summary: string | null // AI-generated
  createdAt: Date
  participants?: CallParticipant[]
}

export interface CallParticipant {
  id: string
  callId: string
  userId: string
  joinedAt: Date
  leftAt: Date | null
  isMuted: boolean
  isVideoOff: boolean
  isScreenSharing: boolean
  user?: {
    id: string
    username: string
    displayName: string | null
    avatar: string | null
  }
}

export interface CallSignal {
  type: 'offer' | 'answer' | 'ice-candidate'
  callId: string
  fromUserId: string
  toUserId: string
  payload: RTCSessionDescriptionInit | RTCIceCandidateInit
}

export interface MediaConstraints {
  audio: boolean | MediaTrackConstraints
  video: boolean | MediaTrackConstraints
}

export interface CallSettings {
  enableNoiseSuppression: boolean
  enableEchoCancellation: boolean
  enableAutoGainControl: boolean
  videoQuality: 'low' | 'medium' | 'high' | 'hd'
  enableBackgroundBlur: boolean
  virtualBackground: string | null
}
