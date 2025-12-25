import { SocketEvents } from '~~/shared/constants'
import type { CallSignal } from '~~/shared/types'

interface PeerConnection {
  userId: string
  connection: RTCPeerConnection
  stream: MediaStream | null
}

const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' }
]

export function useWebRTC() {
  const callStore = useCallStore()
  const authStore = useAuthStore()
  const { emit } = useSocket()

  const peerConnections = ref<Map<string, PeerConnection>>(new Map())
  const pendingCandidates = ref<Map<string, RTCIceCandidateInit[]>>(new Map())
  const connectionState = ref<RTCPeerConnectionState>('new')

  // Create a new peer connection for a user
  function createPeerConnection(userId: string): RTCPeerConnection {
    const config: RTCConfiguration = {
      iceServers: ICE_SERVERS,
      iceCandidatePoolSize: 10
    }

    const pc = new RTCPeerConnection(config)

    // Add local tracks to the connection
    if (callStore.localStream) {
      callStore.localStream.getTracks().forEach(track => {
        pc.addTrack(track, callStore.localStream!)
      })
    }

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate && callStore.activeCall) {
        emit(SocketEvents.CALL_SIGNAL, {
          callId: callStore.activeCall.id,
          toUserId: userId,
          type: 'ice-candidate',
          payload: event.candidate.toJSON()
        })
      }
    }

    // Handle ICE connection state changes
    pc.oniceconnectionstatechange = () => {
      console.log(`[WebRTC] ICE connection state for ${userId}:`, pc.iceConnectionState)

      if (pc.iceConnectionState === 'failed') {
        // Attempt ICE restart
        pc.restartIce()
      } else if (pc.iceConnectionState === 'disconnected') {
        // Handle temporary disconnection
        setTimeout(() => {
          if (pc.iceConnectionState === 'disconnected') {
            handlePeerDisconnected(userId)
          }
        }, 5000)
      }
    }

    // Handle connection state changes
    pc.onconnectionstatechange = () => {
      console.log(`[WebRTC] Connection state for ${userId}:`, pc.connectionState)
      connectionState.value = pc.connectionState

      if (pc.connectionState === 'connected') {
        // Connection established
        console.log(`[WebRTC] Connected to peer ${userId}`)
      } else if (pc.connectionState === 'failed') {
        handlePeerDisconnected(userId)
      }
    }

    // Handle incoming remote tracks
    pc.ontrack = (event) => {
      console.log(`[WebRTC] Received track from ${userId}:`, event.track.kind)

      const existingPeer = peerConnections.value.get(userId)
      if (existingPeer) {
        if (!existingPeer.stream) {
          existingPeer.stream = new MediaStream()
        }
        existingPeer.stream.addTrack(event.track)
        callStore.addRemoteStream(userId, existingPeer.stream)
      }
    }

    // Handle negotiation needed (for renegotiation)
    pc.onnegotiationneeded = async () => {
      console.log(`[WebRTC] Negotiation needed for ${userId}`)
      // Only create offer if we're the initiator
      if (callStore.activeCall?.initiatorId === authStore.user?.id) {
        try {
          await createAndSendOffer(userId, pc)
        } catch (error) {
          console.error('[WebRTC] Negotiation error:', error)
        }
      }
    }

    peerConnections.value.set(userId, {
      userId,
      connection: pc,
      stream: null
    })

    return pc
  }

  // Create and send an offer to a peer
  async function createAndSendOffer(userId: string, pc?: RTCPeerConnection) {
    if (!pc) {
      pc = peerConnections.value.get(userId)?.connection
      if (!pc) {
        pc = createPeerConnection(userId)
      }
    }

    try {
      const offer = await pc.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: callStore.activeCall?.type === 'VIDEO'
      })

      await pc.setLocalDescription(offer)

      emit(SocketEvents.CALL_SIGNAL, {
        callId: callStore.activeCall?.id,
        toUserId: userId,
        type: 'offer',
        payload: offer
      })

      console.log(`[WebRTC] Sent offer to ${userId}`)
    } catch (error) {
      console.error('[WebRTC] Error creating offer:', error)
      throw error
    }
  }

  // Handle incoming offer
  async function handleOffer(signal: CallSignal) {
    const { fromUserId, payload } = signal

    let pc = peerConnections.value.get(fromUserId)?.connection
    if (!pc) {
      pc = createPeerConnection(fromUserId)
    }

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(payload as RTCSessionDescriptionInit))

      // Apply any pending ICE candidates
      const candidates = pendingCandidates.value.get(fromUserId) || []
      for (const candidate of candidates) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate))
      }
      pendingCandidates.value.delete(fromUserId)

      // Create and send answer
      const answer = await pc.createAnswer()
      await pc.setLocalDescription(answer)

      emit(SocketEvents.CALL_SIGNAL, {
        callId: callStore.activeCall?.id,
        toUserId: fromUserId,
        type: 'answer',
        payload: answer
      })

      console.log(`[WebRTC] Sent answer to ${fromUserId}`)
    } catch (error) {
      console.error('[WebRTC] Error handling offer:', error)
      throw error
    }
  }

  // Handle incoming answer
  async function handleAnswer(signal: CallSignal) {
    const { fromUserId, payload } = signal

    const pc = peerConnections.value.get(fromUserId)?.connection
    if (!pc) {
      console.error('[WebRTC] No peer connection for answer')
      return
    }

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(payload as RTCSessionDescriptionInit))

      // Apply any pending ICE candidates
      const candidates = pendingCandidates.value.get(fromUserId) || []
      for (const candidate of candidates) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate))
      }
      pendingCandidates.value.delete(fromUserId)

      console.log(`[WebRTC] Received answer from ${fromUserId}`)
    } catch (error) {
      console.error('[WebRTC] Error handling answer:', error)
      throw error
    }
  }

  // Handle incoming ICE candidate
  async function handleIceCandidate(signal: CallSignal) {
    const { fromUserId, payload } = signal

    const pc = peerConnections.value.get(fromUserId)?.connection

    if (!pc || !pc.remoteDescription) {
      // Queue candidate for later
      if (!pendingCandidates.value.has(fromUserId)) {
        pendingCandidates.value.set(fromUserId, [])
      }
      pendingCandidates.value.get(fromUserId)!.push(payload as RTCIceCandidateInit)
      return
    }

    try {
      await pc.addIceCandidate(new RTCIceCandidate(payload as RTCIceCandidateInit))
      console.log(`[WebRTC] Added ICE candidate from ${fromUserId}`)
    } catch (error) {
      console.error('[WebRTC] Error adding ICE candidate:', error)
    }
  }

  // Handle incoming signal (called from socket handler)
  function handleSignal(signal: CallSignal) {
    switch (signal.type) {
      case 'offer':
        handleOffer(signal)
        break
      case 'answer':
        handleAnswer(signal)
        break
      case 'ice-candidate':
        handleIceCandidate(signal)
        break
    }
  }

  // Handle peer disconnection
  function handlePeerDisconnected(userId: string) {
    const peer = peerConnections.value.get(userId)
    if (peer) {
      peer.connection.close()
      if (peer.stream) {
        peer.stream.getTracks().forEach(track => track.stop())
      }
      peerConnections.value.delete(userId)
      callStore.removeParticipant(userId)
    }
  }

  // Start a call with participants
  async function startCall(participantIds: string[]) {
    // Create peer connections and send offers to all participants
    for (const userId of participantIds) {
      if (userId !== authStore.user?.id) {
        await createAndSendOffer(userId)
      }
    }
  }

  // Join an existing call
  async function joinCall(callId: string) {
    // Peer connections will be created when we receive offers
    console.log(`[WebRTC] Joining call ${callId}`)
  }

  // Leave the call
  function leaveCall() {
    // Close all peer connections
    for (const [userId, peer] of peerConnections.value) {
      peer.connection.close()
      if (peer.stream) {
        peer.stream.getTracks().forEach(track => track.stop())
      }
    }
    peerConnections.value.clear()
    pendingCandidates.value.clear()
    connectionState.value = 'new'
  }

  // Replace video track (for screen sharing)
  async function replaceVideoTrack(newTrack: MediaStreamTrack) {
    for (const [, peer] of peerConnections.value) {
      const sender = peer.connection.getSenders().find(s => s.track?.kind === 'video')
      if (sender) {
        await sender.replaceTrack(newTrack)
      }
    }
  }

  // Toggle audio track
  function toggleAudio(enabled: boolean) {
    if (callStore.localStream) {
      callStore.localStream.getAudioTracks().forEach(track => {
        track.enabled = enabled
      })
    }
  }

  // Toggle video track
  function toggleVideo(enabled: boolean) {
    if (callStore.localStream) {
      callStore.localStream.getVideoTracks().forEach(track => {
        track.enabled = enabled
      })
    }
  }

  // Get connection stats
  async function getConnectionStats(userId: string): Promise<RTCStatsReport | null> {
    const pc = peerConnections.value.get(userId)?.connection
    if (!pc) return null
    return await pc.getStats()
  }

  return {
    peerConnections: readonly(peerConnections),
    connectionState: readonly(connectionState),
    createPeerConnection,
    createAndSendOffer,
    handleSignal,
    handlePeerDisconnected,
    startCall,
    joinCall,
    leaveCall,
    replaceVideoTrack,
    toggleAudio,
    toggleVideo,
    getConnectionStats
  }
}
