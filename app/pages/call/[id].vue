<script setup lang="ts">
import { SocketEvents } from '~~/shared/constants/events'

definePageMeta({
  layout: 'call'
})

const route = useRoute()
const router = useRouter()
const callStore = useCallStore()
const authStore = useAuthStore()
const { handleSignal, startCall, leaveCall, toggleAudio, toggleVideo } = useWebRTC()

const callId = computed(() => route.params.id as string)

// Video element refs
const localVideoRef = ref<HTMLVideoElement | null>(null)
const remoteVideoRefs = ref<Map<string, HTMLVideoElement>>(new Map())

// Call duration timer
const callDuration = ref(0)
const durationInterval = ref<ReturnType<typeof setInterval> | null>(null)

// UI state
const showParticipants = ref(false)
const showSettings = ref(false)

// Computed
const call = computed(() => callStore.activeCall)
const isConnected = computed(() => call.value?.status === 'ACTIVE')
const participants = computed(() => callStore.participants)
const remoteStreams = computed(() => callStore.remoteStreams)

// Format call duration
const formattedDuration = computed(() => {
  const hours = Math.floor(callDuration.value / 3600)
  const minutes = Math.floor((callDuration.value % 3600) / 60)
  const seconds = callDuration.value % 60

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
})

// Get call status text
const callStatusText = computed(() => {
  switch (call.value?.status) {
    case 'INITIATING':
      return 'Starting call...'
    case 'RINGING':
      return 'Ringing...'
    case 'CONNECTING':
      return 'Connecting...'
    case 'ACTIVE':
      return formattedDuration.value
    case 'ON_HOLD':
      return 'On hold'
    default:
      return ''
  }
})

// Get other participant info for 1:1 calls
const otherParticipant = computed(() => {
  if (!call.value || participants.value.length === 0) return null
  return participants.value.find(p => p.userId !== authStore.user?.id)
})

// Set local video stream when available
watch(() => callStore.localStream, (stream) => {
  console.log('[Call Page] Local stream changed:', stream)
  if (stream && localVideoRef.value) {
    localVideoRef.value.srcObject = stream
    console.log('[Call Page] Set local video srcObject')
  }
}, { immediate: true })

// Update remote video elements when streams change
watch(remoteStreams, (streams) => {
  for (const [userId, stream] of streams) {
    const videoEl = remoteVideoRefs.value.get(userId)
    if (videoEl && videoEl.srcObject !== stream) {
      videoEl.srcObject = stream
    }
  }
}, { deep: true })

// Start call duration timer when connected
watch(isConnected, (connected) => {
  if (connected) {
    durationInterval.value = setInterval(() => {
      callDuration.value++
    }, 1000)
  } else if (durationInterval.value) {
    clearInterval(durationInterval.value)
    durationInterval.value = null
  }
})

// Load call on mount
onMounted(async () => {
  console.log('[Call Page] Mounting, callId:', callId.value)

  try {
    // Fetch call details
    const callData = await $fetch(`/api/calls/${callId.value}`, {
      headers: {
        Authorization: `Bearer ${authStore.accessToken}`
      }
    })

    console.log('[Call Page] Call data:', callData)

    // Initialize media stream if not already initialized
    if (!callStore.localStream) {
      console.log('[Call Page] Initializing media stream...')
      const constraints = {
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        },
        video: callData.type === 'VIDEO' ? {
          width: 1280,
          height: 720,
          frameRate: 30
        } : false
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints)
        callStore.localStream = stream
        console.log('[Call Page] Media stream initialized:', stream.getTracks())

        // Set local video
        if (localVideoRef.value) {
          localVideoRef.value.srcObject = stream
        }
      } catch (mediaError) {
        console.error('[Call Page] Media permission denied:', mediaError)
        alert('Camera and microphone access is required for video calls')
        router.push('/chats')
        return
      }
    }

    // Set active call in store
    callStore.activeCall = callData

    // Join the Socket.IO room for this call
    const { emit } = useSocket()
    emit(SocketEvents.CALL_ROOM_JOIN, { callId: callId.value })
    console.log('[Call Page] Joined call room')

    // If we're the initiator and there are other participants, start WebRTC
    if (callData.initiatorId === authStore.user?.id) {
      const participantIds = callData.participants?.map(p => p.userId).filter(id => id !== authStore.user?.id) || []
      if (participantIds.length > 0) {
        console.log('[Call Page] Starting WebRTC with participants:', participantIds)
        await startCall(participantIds)
      } else {
        console.log('[Call Page] No other participants yet')
      }
    }
  } catch (err) {
    console.error('[Call Page] Failed to load call:', err)
    router.push('/chats')
  }
})

// Cleanup on unmount
onUnmounted(() => {
  console.log('[Call Page] Unmounting, cleaning up...')

  if (durationInterval.value) {
    clearInterval(durationInterval.value)
  }

  // Stop all media tracks to release camera/microphone
  if (callStore.localStream) {
    callStore.localStream.getTracks().forEach(track => {
      track.stop()
      console.log('[Call Page] Stopped track:', track.kind)
    })
  }

  // Leave WebRTC connections
  leaveCall()

  console.log('[Call Page] Cleanup complete')
})

// Call actions
function handleToggleMute() {
  callStore.toggleMute()
  toggleAudio(!callStore.isMuted)
}

function handleToggleVideo() {
  callStore.toggleVideo()
  toggleVideo(!callStore.isVideoOff)
}

async function handleToggleScreenShare() {
  await callStore.toggleScreenShare()
}

async function handleEndCall() {
  console.log('[Call Page] Ending call...')
  leaveCall()
  await callStore.endCall()
  router.push('/chats')
}

// Set ref for remote video
function setRemoteVideoRef(userId: string, el: HTMLVideoElement | null) {
  if (el) {
    remoteVideoRefs.value.set(userId, el)
    const stream = remoteStreams.value.get(userId)
    if (stream) {
      el.srcObject = stream
    }
  } else {
    remoteVideoRefs.value.delete(userId)
  }
}

useHead({
  title: 'Call'
})
</script>

<template>
  <div class="h-full flex flex-col text-neutral-900 dark:text-white">
    <!-- Main video area -->
    <div class="flex-1 relative bg-neutral-50 dark:bg-black">
      <!-- Remote videos grid -->
      <div
        class="absolute inset-0 grid gap-2 p-2"
        :class="[
          remoteStreams.size === 0 ? 'grid-cols-1' : '',
          remoteStreams.size === 1 ? 'grid-cols-1' : '',
          remoteStreams.size === 2 ? 'grid-cols-2' : '',
          remoteStreams.size >= 3 && remoteStreams.size <= 4 ? 'grid-cols-2 grid-rows-2' : '',
          remoteStreams.size > 4 ? 'grid-cols-3 grid-rows-2' : ''
        ]"
      >
        <!-- No remote streams yet - show waiting state -->
        <div
          v-if="remoteStreams.size === 0"
          class="flex items-center justify-center"
        >
          <div class="text-center">
            <UAvatar
              v-if="otherParticipant?.user"
              :src="otherParticipant.user.avatar"
              :alt="otherParticipant.user.displayName || otherParticipant.user.username"
              size="3xl"
              class="mb-4"
            />
            <div
              v-else
              class="w-32 h-32 rounded-full bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center mx-auto mb-4"
            >
              <UIcon name="i-heroicons-user" class="w-16 h-16 text-neutral-400 dark:text-neutral-500" />
            </div>
            <h2 class="text-xl font-semibold mb-2 text-neutral-900 dark:text-white">
              {{ otherParticipant?.user?.displayName || otherParticipant?.user?.username || 'Connecting...' }}
            </h2>
            <p class="text-neutral-600 dark:text-neutral-400">{{ callStatusText }}</p>
          </div>
        </div>

        <!-- Remote video streams -->
        <div
          v-for="[userId, stream] in remoteStreams"
          :key="userId"
          class="relative bg-neutral-200 dark:bg-neutral-800 rounded-lg overflow-hidden"
        >
          <video
            :ref="(el) => setRemoteVideoRef(userId, el as HTMLVideoElement)"
            autoplay
            playsinline
            class="w-full h-full object-cover"
          />

          <!-- Participant name overlay -->
          <div class="absolute bottom-2 left-2 bg-black/60 rounded px-2 py-1 text-sm">
            {{ participants.find(p => p.userId === userId)?.user?.displayName || 'Participant' }}
          </div>

          <!-- Mute indicator -->
          <div
            v-if="participants.find(p => p.userId === userId)?.isMuted"
            class="absolute top-2 right-2 bg-red-500 rounded-full p-1"
          >
            <UIcon name="i-heroicons-microphone-slash" class="w-4 h-4" />
          </div>
        </div>
      </div>

      <!-- Local video (picture-in-picture) -->
      <div
        class="absolute bottom-24 right-4 w-40 h-28 md:w-56 md:h-40 rounded-lg overflow-hidden shadow-lg border-2 border-neutral-300 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800"
      >
        <video
          ref="localVideoRef"
          autoplay
          playsinline
          muted
          class="w-full h-full object-cover"
          :class="{ 'opacity-0': callStore.isVideoOff }"
        />

        <!-- Video off overlay -->
        <div
          v-if="callStore.isVideoOff"
          class="absolute inset-0 flex items-center justify-center bg-neutral-200 dark:bg-neutral-800"
        >
          <UIcon name="i-heroicons-video-camera-slash" class="w-8 h-8 text-neutral-400 dark:text-neutral-500" />
        </div>

        <!-- Mute indicator -->
        <div
          v-if="callStore.isMuted"
          class="absolute bottom-2 left-2 bg-red-500 rounded-full p-1"
        >
          <UIcon name="i-heroicons-microphone-slash" class="w-3 h-3" />
        </div>
      </div>

      <!-- Participants panel (slide in) -->
      <Transition name="slide">
        <div
          v-if="showParticipants"
          class="absolute top-0 right-0 h-full w-80 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-sm border-l border-neutral-300 dark:border-neutral-700 p-4"
        >
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-neutral-900 dark:text-white">Participants ({{ participants.length }})</h3>
            <UButton
              icon="i-heroicons-x-mark"
              variant="ghost"
              size="sm"
              @click="showParticipants = false"
            />
          </div>

          <div class="space-y-2">
            <div
              v-for="participant in participants"
              :key="participant.id"
              class="flex items-center gap-3 p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <UAvatar
                :src="participant.user?.avatar"
                :alt="participant.user?.displayName || participant.user?.username"
                size="sm"
              />
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium truncate text-neutral-900 dark:text-white">
                  {{ participant.user?.displayName || participant.user?.username }}
                  <span v-if="participant.userId === authStore.user?.id" class="text-neutral-500 dark:text-neutral-400">(You)</span>
                </p>
              </div>
              <div class="flex gap-1">
                <UIcon
                  v-if="participant.isMuted"
                  name="i-heroicons-microphone-slash"
                  class="w-4 h-4 text-red-500"
                />
                <UIcon
                  v-if="participant.isVideoOff"
                  name="i-heroicons-video-camera-slash"
                  class="w-4 h-4 text-red-500"
                />
                <UIcon
                  v-if="participant.isScreenSharing"
                  name="i-heroicons-computer-desktop"
                  class="w-4 h-4 text-primary-500"
                />
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </div>

    <!-- Call controls -->
    <div class="bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 px-4 py-4">
      <div class="flex items-center justify-center gap-4">
        <!-- Mute toggle -->
        <UButton
          :icon="callStore.isMuted ? 'i-heroicons-microphone-slash' : 'i-heroicons-microphone'"
          :color="callStore.isMuted ? 'red' : 'neutral'"
          variant="soft"
          size="lg"
          class="rounded-full"
          :aria-label="callStore.isMuted ? 'Unmute' : 'Mute'"
          @click="handleToggleMute"
        />

        <!-- Video toggle -->
        <UButton
          :icon="callStore.isVideoOff ? 'i-heroicons-video-camera-slash' : 'i-heroicons-video-camera'"
          :color="callStore.isVideoOff ? 'red' : 'neutral'"
          variant="soft"
          size="lg"
          class="rounded-full"
          :aria-label="callStore.isVideoOff ? 'Turn on camera' : 'Turn off camera'"
          @click="handleToggleVideo"
        />

        <!-- Screen share -->
        <UButton
          icon="i-heroicons-computer-desktop"
          :color="callStore.isScreenSharing ? 'primary' : 'neutral'"
          variant="soft"
          size="lg"
          class="rounded-full"
          aria-label="Share screen"
          @click="handleToggleScreenShare"
        />

        <!-- Participants -->
        <UButton
          icon="i-heroicons-user-group"
          :color="showParticipants ? 'primary' : 'neutral'"
          variant="soft"
          size="lg"
          class="rounded-full"
          aria-label="Show participants"
          @click="showParticipants = !showParticipants"
        >
          <template #trailing>
            <span class="text-xs">{{ participants.length }}</span>
          </template>
        </UButton>

        <!-- End call -->
        <UButton
          icon="i-heroicons-phone-x-mark"
          color="red"
          size="lg"
          class="rounded-full px-8"
          aria-label="End call"
          @click="handleEndCall"
        />
      </div>

      <!-- Call status -->
      <p class="text-center text-sm text-neutral-600 dark:text-neutral-400 mt-2">
        {{ callStatusText }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}
</style>
