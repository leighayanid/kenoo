import { shallowRef } from 'vue'
import type { Call, CallParticipant, CallSettings, CallType } from '~~/shared/types'

// Browser-only streams stored outside reactive state
let _localStream: MediaStream | null = null
let _remoteStreams: Map<string, MediaStream> = new Map()

export const useCallStore = defineStore('call', () => {
  // Serializable state
  const activeCall = ref<Call | null>(null)
  const participants = ref<CallParticipant[]>([])
  const isConnecting = ref(false)
  const isMuted = ref(false)
  const isVideoOff = ref(false)
  const isScreenSharing = ref(false)
  const isRecording = ref(false)
  const callSettings = ref<CallSettings>({
    enableNoiseSuppression: true,
    enableEchoCancellation: true,
    enableAutoGainControl: true,
    videoQuality: 'high',
    enableBackgroundBlur: false,
    virtualBackground: null
  })
  const transcription = ref<string[]>([])
  const incomingCall = ref<Call | null>(null)

  // Non-serializable refs (client-only, use shallowRef to avoid deep reactivity)
  const localStream = shallowRef<MediaStream | null>(null)
  const remoteStreams = shallowRef<Map<string, MediaStream>>(new Map())

  // Getters
  const isInCall = computed(() => !!activeCall.value && activeCall.value.status === 'ACTIVE')
  const callDuration = computed(() => {
    if (!activeCall.value?.startedAt) return 0
    return Math.floor((Date.now() - new Date(activeCall.value.startedAt).getTime()) / 1000)
  })
  const participantCount = computed(() => participants.value.length)

  // Helper function for video constraints
  function getVideoConstraints() {
    const qualityMap = {
      low: { width: 320, height: 240, frameRate: 15 },
      medium: { width: 640, height: 480, frameRate: 24 },
      high: { width: 1280, height: 720, frameRate: 30 },
      hd: { width: 1920, height: 1080, frameRate: 30 }
    }
    return qualityMap[callSettings.value.videoQuality]
  }

  // Actions
  async function initiateCall(conversationId: string, type: CallType) {
    isConnecting.value = true

    try {
      const constraints = {
        audio: {
          echoCancellation: callSettings.value.enableEchoCancellation,
          noiseSuppression: callSettings.value.enableNoiseSuppression,
          autoGainControl: callSettings.value.enableAutoGainControl
        },
        video: type === 'VIDEO' ? getVideoConstraints() : false
      }

      _localStream = await navigator.mediaDevices.getUserMedia(constraints)
      localStream.value = _localStream

      const authStore = useAuthStore()
      const call = await $fetch<Call>('/api/calls/initiate', {
        method: 'POST',
        body: { conversationId, type },
        headers: {
          Authorization: `Bearer ${authStore.accessToken}`
        }
      })

      activeCall.value = call
      return call
    } catch (error) {
      endCall()
      throw error
    } finally {
      isConnecting.value = false
    }
  }

  async function createRoom(type: CallType = 'VIDEO', roomName?: string) {
    isConnecting.value = true

    try {
      const constraints = {
        audio: {
          echoCancellation: callSettings.value.enableEchoCancellation,
          noiseSuppression: callSettings.value.enableNoiseSuppression,
          autoGainControl: callSettings.value.enableAutoGainControl
        },
        video: type === 'VIDEO' ? getVideoConstraints() : false
      }

      _localStream = await navigator.mediaDevices.getUserMedia(constraints)
      localStream.value = _localStream

      const authStore = useAuthStore()
      const call = await $fetch<Call & { inviteLink: string }>('/api/calls/create-room', {
        method: 'POST',
        body: { type, roomName },
        headers: {
          Authorization: `Bearer ${authStore.accessToken}`
        }
      })

      activeCall.value = call
      return call
    } catch (error) {
      endCall()
      throw error
    } finally {
      isConnecting.value = false
    }
  }

  async function joinRoom(inviteCode: string) {
    isConnecting.value = true

    try {
      const authStore = useAuthStore()
      const roomInfo = await $fetch<Call>(`/api/calls/join/${inviteCode}`, {
        headers: {
          Authorization: `Bearer ${authStore.accessToken}`
        }
      })

      const constraints = {
        audio: {
          echoCancellation: callSettings.value.enableEchoCancellation,
          noiseSuppression: callSettings.value.enableNoiseSuppression,
          autoGainControl: callSettings.value.enableAutoGainControl
        },
        video: roomInfo?.type === 'VIDEO' ? getVideoConstraints() : false
      }

      _localStream = await navigator.mediaDevices.getUserMedia(constraints)
      localStream.value = _localStream

      const call = await $fetch<Call>(`/api/calls/join/${inviteCode}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authStore.accessToken}`
        }
      })

      activeCall.value = call
      return call
    } catch (error) {
      endCall()
      throw error
    } finally {
      isConnecting.value = false
    }
  }

  async function acceptCall(callId: string) {
    isConnecting.value = true

    try {
      const call = incomingCall.value
      if (!call) throw new Error('No incoming call')

      const constraints = {
        audio: {
          echoCancellation: callSettings.value.enableEchoCancellation,
          noiseSuppression: callSettings.value.enableNoiseSuppression,
          autoGainControl: callSettings.value.enableAutoGainControl
        },
        video: call.type === 'VIDEO' ? getVideoConstraints() : false
      }

      _localStream = await navigator.mediaDevices.getUserMedia(constraints)
      localStream.value = _localStream

      const authStore = useAuthStore()
      const acceptedCall = await $fetch<Call>(`/api/calls/${callId}/accept`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authStore.accessToken}`
        }
      })

      activeCall.value = acceptedCall
      incomingCall.value = null
      return acceptedCall
    } catch (error) {
      endCall()
      throw error
    } finally {
      isConnecting.value = false
    }
  }

  async function declineCall(callId: string) {
    const authStore = useAuthStore()
    await $fetch(`/api/calls/${callId}/decline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authStore.accessToken}`
      }
    })

    incomingCall.value = null
  }

  async function endCall() {
    if (activeCall.value) {
      try {
        const authStore = useAuthStore()
        await $fetch(`/api/calls/${activeCall.value.id}/end`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${authStore.accessToken}`
          }
        })
      } catch {
        // Ignore errors when ending call
      }
    }

    // Stop all streams
    _localStream?.getTracks().forEach(track => track.stop())
    _remoteStreams.forEach(stream => {
      stream.getTracks().forEach(track => track.stop())
    })

    // Reset state
    activeCall.value = null
    participants.value = []
    _localStream = null
    localStream.value = null
    _remoteStreams.clear()
    remoteStreams.value = new Map()
    isMuted.value = false
    isVideoOff.value = false
    isScreenSharing.value = false
    isRecording.value = false
    transcription.value = []
  }

  function toggleMute() {
    if (_localStream) {
      const audioTrack = _localStream.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = isMuted.value
        isMuted.value = !isMuted.value
      }
    }
  }

  function toggleVideo() {
    if (_localStream) {
      const videoTrack = _localStream.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = isVideoOff.value
        isVideoOff.value = !isVideoOff.value
      }
    }
  }

  async function toggleScreenShare() {
    if (isScreenSharing.value) {
      const screenTrack = _localStream?.getVideoTracks().find(t => t.label.includes('screen'))
      screenTrack?.stop()
      isScreenSharing.value = false
    } else {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        })

        const screenTrack = screenStream.getVideoTracks()[0]
        screenTrack.onended = () => {
          isScreenSharing.value = false
        }

        isScreenSharing.value = true
      } catch {
        // User cancelled or error
      }
    }
  }

  function toggleRecording() {
    isRecording.value = !isRecording.value
  }

  function setIncomingCall(call: Call) {
    incomingCall.value = call
  }

  function addParticipant(participant: CallParticipant) {
    if (!participants.value.some(p => p.id === participant.id)) {
      participants.value.push(participant)
    }
  }

  function removeParticipant(participantId: string) {
    participants.value = participants.value.filter(p => p.id !== participantId)
    _remoteStreams.delete(participantId)
    remoteStreams.value = new Map(_remoteStreams)
  }

  function addRemoteStream(participantId: string, stream: MediaStream) {
    _remoteStreams.set(participantId, stream)
    remoteStreams.value = new Map(_remoteStreams)
  }

  function addTranscription(text: string) {
    transcription.value.push(text)
  }

  function updateCallSettings(settings: Partial<CallSettings>) {
    callSettings.value = { ...callSettings.value, ...settings }
  }

  return {
    // State
    activeCall,
    participants,
    localStream,
    remoteStreams,
    isConnecting,
    isMuted,
    isVideoOff,
    isScreenSharing,
    isRecording,
    callSettings,
    transcription,
    incomingCall,

    // Getters
    isInCall,
    callDuration,
    participantCount,

    // Actions
    initiateCall,
    createRoom,
    joinRoom,
    acceptCall,
    declineCall,
    endCall,
    toggleMute,
    toggleVideo,
    toggleScreenShare,
    toggleRecording,
    setIncomingCall,
    addParticipant,
    removeParticipant,
    addRemoteStream,
    addTranscription,
    updateCallSettings,
    getVideoConstraints
  }
})
