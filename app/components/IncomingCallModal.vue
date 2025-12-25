<script setup lang="ts">
const router = useRouter()
const callStore = useCallStore()

const incomingCall = computed(() => callStore.incomingCall)
const isVisible = computed(() => !!incomingCall.value)

// Call info
const callerName = computed(() => {
  const call = incomingCall.value as any
  return call?.initiator?.displayName || call?.initiator?.username || 'Unknown'
})

const callerAvatar = computed(() => {
  const call = incomingCall.value as any
  return call?.initiator?.avatar
})

const callType = computed(() => {
  return incomingCall.value?.type === 'VIDEO' ? 'Video' : 'Voice'
})

// Ringtone using Web Audio API
let audioContext: AudioContext | null = null
let gainNode: GainNode | null = null
let ringtoneInterval: ReturnType<typeof setInterval> | null = null

function playRingtone() {
  try {
    audioContext = new AudioContext()
    gainNode = audioContext.createGain()
    gainNode.connect(audioContext.destination)
    gainNode.gain.value = 0.3

    // Play a repeating two-tone ringtone pattern
    const playTone = () => {
      if (!audioContext || !gainNode) return

      // First tone
      const osc1 = audioContext.createOscillator()
      osc1.type = 'sine'
      osc1.frequency.value = 440
      osc1.connect(gainNode)
      osc1.start()
      osc1.stop(audioContext.currentTime + 0.2)

      // Second tone after short delay
      setTimeout(() => {
        if (!audioContext || !gainNode) return
        const osc2 = audioContext.createOscillator()
        osc2.type = 'sine'
        osc2.frequency.value = 520
        osc2.connect(gainNode)
        osc2.start()
        osc2.stop(audioContext.currentTime + 0.2)
      }, 250)
    }

    playTone()
    ringtoneInterval = setInterval(playTone, 1500)
  } catch {
    // Web Audio API may not be available
  }
}

function stopRingtone() {
  if (ringtoneInterval) {
    clearInterval(ringtoneInterval)
    ringtoneInterval = null
  }
  if (audioContext) {
    audioContext.close()
    audioContext = null
  }
}

// Play ringtone when call comes in
watch(isVisible, (visible) => {
  if (visible) {
    playRingtone()
  } else {
    stopRingtone()
  }
})

onUnmounted(() => {
  stopRingtone()
})

// Accept call
async function acceptCall() {
  if (!incomingCall.value) return

  try {
    const call = await callStore.acceptCall(incomingCall.value.id)
    if (call) {
      router.push(`/call/${call.id}`)
    }
  } catch (error) {
    console.error('Failed to accept call:', error)
  }
}

// Decline call
async function declineCall() {
  if (!incomingCall.value) return

  try {
    await callStore.declineCall(incomingCall.value.id)
  } catch (error) {
    console.error('Failed to decline call:', error)
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="isVisible"
        class="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm"
      >
        <div class="bg-neutral-900 rounded-2xl p-8 shadow-2xl border border-neutral-700 max-w-sm w-full mx-4 text-center">
          <!-- Caller avatar with pulsing ring -->
          <div class="relative inline-block mb-6">
            <div class="absolute inset-0 rounded-full bg-primary-500/30 animate-ping" />
            <div class="absolute -inset-2 rounded-full bg-primary-500/20 animate-pulse" />
            <UAvatar
              :src="callerAvatar"
              :alt="callerName"
              size="3xl"
              class="relative z-10 ring-4 ring-primary-500"
            />
          </div>

          <!-- Caller info -->
          <h2 class="text-xl font-semibold text-white mb-1">
            {{ callerName }}
          </h2>
          <p class="text-neutral-400 mb-8">
            Incoming {{ callType }} Call
          </p>

          <!-- Action buttons -->
          <div class="flex justify-center gap-8">
            <!-- Decline -->
            <div class="text-center">
              <button
                class="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center transition-colors"
                aria-label="Decline call"
                @click="declineCall"
              >
                <UIcon name="i-heroicons-phone-x-mark" class="w-8 h-8 text-white" />
              </button>
              <span class="text-sm text-neutral-400 mt-2 block">Decline</span>
            </div>

            <!-- Accept -->
            <div class="text-center">
              <button
                class="w-16 h-16 rounded-full bg-green-500 hover:bg-green-600 flex items-center justify-center transition-colors animate-pulse"
                aria-label="Accept call"
                @click="acceptCall"
              >
                <UIcon
                  :name="callType === 'Video' ? 'i-heroicons-video-camera' : 'i-heroicons-phone'"
                  class="w-8 h-8 text-white"
                />
              </button>
              <span class="text-sm text-neutral-400 mt-2 block">Accept</span>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .bg-neutral-900,
.modal-leave-to .bg-neutral-900 {
  transform: scale(0.9);
}
</style>
