<script setup lang="ts">
useHead({
  title: 'Keno - Video Calls & Chat'
})

const authStore = useAuthStore()
const router = useRouter()
const toast = useToast()

const meetingCode = ref('')
const isCreatingRoom = ref(false)
const generatedLink = ref('')
const showLinkModal = ref(false)

// Create a new instant meeting
async function startInstantMeeting() {
  isCreatingRoom.value = true
  try {
    const response = await $fetch('/api/calls/create-room', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authStore.accessToken}`
      },
      body: {
        roomName: `${authStore.user?.displayName || authStore.user?.username}'s Meeting`,
        type: 'VIDEO'
      }
    })

    // Navigate to the call page using the correct id field
    console.log('Created meeting:', response)
    router.push(`/call/${response.id}`)
  } catch (error: any) {
    console.error('Failed to create meeting:', error)
    toast.add({
      title: 'Failed to create meeting',
      description: error.data?.message || error.message || 'Please try again',
      color: 'red'
    })
  } finally {
    isCreatingRoom.value = false
  }
}

// Generate a shareable link
async function generateMeetingLink() {
  isCreatingRoom.value = true
  try {
    const response = await $fetch('/api/calls/create-room', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authStore.accessToken}`
      },
      body: {
        roomName: `${authStore.user?.displayName || authStore.user?.username}'s Meeting`,
        type: 'VIDEO'
      }
    })

    // Use import.meta.client to safely access window
    if (import.meta.client) {
      const baseUrl = window.location.origin
      generatedLink.value = `${baseUrl}/call/join/${response.inviteCode}`
    } else {
      // Fallback for SSR - just use the path
      generatedLink.value = `/call/join/${response.inviteCode}`
    }
    showLinkModal.value = true
  } catch (error: any) {
    toast.add({
      title: 'Failed to generate link',
      description: error.data?.message || 'Please try again',
      color: 'red'
    })
  } finally {
    isCreatingRoom.value = false
  }
}

// Join a meeting by code
function joinMeeting() {
  if (!meetingCode.value.trim()) {
    toast.add({
      title: 'Please enter a meeting code',
      color: 'orange'
    })
    return
  }

  router.push(`/call/join/${meetingCode.value.trim()}`)
}

// Copy link to clipboard
async function copyLink() {
  try {
    await navigator.clipboard.writeText(generatedLink.value)
    toast.add({
      title: 'Link copied!',
      description: 'Meeting link copied to clipboard',
      color: 'green'
    })
  } catch (error) {
    toast.add({
      title: 'Failed to copy',
      description: 'Please copy the link manually',
      color: 'red'
    })
  }
}

const currentTime = ref(new Date())
onMounted(() => {
  const interval = setInterval(() => {
    currentTime.value = new Date()
  }, 1000)

  onUnmounted(() => {
    clearInterval(interval)
  })
})

const formattedTime = computed(() => {
  return currentTime.value.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
})

const formattedDate = computed(() => {
  return currentTime.value.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })
})
</script>

<template>
  <div class="flex-1 flex flex-col items-center justify-center p-8">
    <!-- Decorative orbs -->
    <div class="orb orb-accent w-[300px] h-[300px] top-0 right-0 animate-pulse-glow opacity-20" />
    <div class="orb orb-cyan w-[200px] h-[200px] bottom-1/4 left-1/4 animate-pulse-glow opacity-15" style="animation-delay: 2s;" />

    <div class="relative z-10 w-full max-w-4xl">
      <!-- Header with Time -->
      <div class="text-center mb-16">
        <div class="font-display text-6xl font-light text-white mb-2 tracking-tight">
          {{ formattedTime }}
        </div>
        <div class="text-lg text-zinc-500">
          {{ formattedDate }}
        </div>
      </div>

      <!-- Main Action Cards -->
      <div class="grid md:grid-cols-2 gap-6 mb-8">
        <!-- New Meeting Card -->
        <div class="glass-card glass-card-hover rounded-2xl p-6 transition-all duration-300">
          <div class="flex items-start gap-4 mb-5">
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
              <UIcon name="i-heroicons-video-camera" class="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 class="font-display text-lg font-semibold text-white mb-1">New meeting</h3>
              <p class="text-sm text-zinc-400">Start an instant video call</p>
            </div>
          </div>
          <button
            :disabled="isCreatingRoom"
            class="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold shadow-lg shadow-violet-500/25 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            @click="startInstantMeeting"
          >
            <UIcon v-if="isCreatingRoom" name="i-heroicons-arrow-path" class="w-5 h-5 animate-spin" />
            <UIcon v-else name="i-heroicons-plus" class="w-5 h-5" />
            <span>{{ isCreatingRoom ? 'Creating...' : 'New meeting' }}</span>
          </button>
        </div>

        <!-- Join Meeting Card -->
        <div class="glass-card glass-card-hover rounded-2xl p-6 transition-all duration-300">
          <div class="flex items-start gap-4 mb-5">
            <div class="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center border border-white/10">
              <UIcon name="i-heroicons-arrow-right-on-rectangle" class="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 class="font-display text-lg font-semibold text-white mb-1">Join meeting</h3>
              <p class="text-sm text-zinc-400">Enter a meeting code to join</p>
            </div>
          </div>
          <div class="flex gap-3">
            <input
              v-model="meetingCode"
              type="text"
              placeholder="Enter code"
              class="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
              @keyup.enter="joinMeeting"
            />
            <button
              class="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-medium transition-all"
              @click="joinMeeting"
            >
              Join
            </button>
          </div>
        </div>
      </div>

      <!-- Secondary Actions -->
      <div class="flex items-center justify-center gap-4 mb-10">
        <button
          :disabled="isCreatingRoom"
          class="flex items-center gap-2 px-4 py-2.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
          @click="generateMeetingLink"
        >
          <UIcon name="i-heroicons-link" class="w-5 h-5" />
          <span>Create meeting link</span>
        </button>

        <div class="w-px h-5 bg-white/10" />

        <NuxtLink to="/contacts">
          <button class="flex items-center gap-2 px-4 py-2.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-all">
            <UIcon name="i-heroicons-user-plus" class="w-5 h-5" />
            <span>Add contacts</span>
          </button>
        </NuxtLink>
      </div>

      <!-- Security Badge -->
      <div class="flex items-center justify-center gap-2 text-zinc-600">
        <UIcon name="i-heroicons-lock-closed" class="w-4 h-4" />
        <span class="text-sm">Secured with end-to-end encryption</span>
      </div>
    </div>

    <!-- Link Generated Modal -->
    <UModal v-model:open="showLinkModal">
      <template #content>
        <div class="p-6 bg-[#111] border border-white/10 rounded-2xl">
          <div class="flex items-center justify-between mb-6">
            <h2 class="font-display text-xl font-semibold text-white">Meeting link ready</h2>
            <button
              class="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
              @click="showLinkModal = false"
            >
              <UIcon name="i-heroicons-x-mark" class="w-5 h-5 text-zinc-400" />
            </button>
          </div>

          <p class="text-sm text-zinc-400 mb-4">
            Share this link with anyone you want to meet with.
          </p>

          <div class="p-4 rounded-xl bg-white/5 border border-white/10 mb-6">
            <div class="flex items-center gap-3">
              <code class="text-sm text-zinc-300 break-all flex-1 font-mono">
                {{ generatedLink }}
              </code>
              <button
                class="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors shrink-0"
                @click="copyLink"
              >
                <UIcon name="i-heroicons-clipboard-document" class="w-5 h-5 text-zinc-400" />
              </button>
            </div>
          </div>

          <div class="flex gap-3">
            <button
              class="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold transition-all flex items-center justify-center gap-2"
              @click="copyLink"
            >
              <UIcon name="i-heroicons-clipboard-document" class="w-5 h-5" />
              Copy link
            </button>

            <button
              class="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium transition-all"
              @click="router.push(generatedLink.startsWith('http') ? new URL(generatedLink).pathname : generatedLink)"
            >
              Join now
            </button>
          </div>

          <div class="mt-6 flex items-center gap-2 text-zinc-500">
            <UIcon name="i-heroicons-information-circle" class="w-4 h-4" />
            <span class="text-xs">This link can be reused multiple times</span>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
