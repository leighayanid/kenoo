<script setup lang="ts">
definePageMeta({
  layout: 'call',
  middleware: 'auth'
})

const route = useRoute()
const router = useRouter()
const callStore = useCallStore()
const authStore = useAuthStore()

const inviteCode = computed(() => route.params.code as string)
const isLoading = ref(true)
const isJoining = ref(false)
const error = ref<string | null>(null)
const roomInfo = ref<{
  id: string
  type: 'VOICE' | 'VIDEO'
  status: string
  roomName: string
  initiator: {
    id: string
    username: string
    displayName: string | null
    avatar: string | null
  }
  participantCount: number
} | null>(null)

// Fetch room info on mount
onMounted(async () => {
  try {
    const { data, error: fetchError } = await useFetch(`/api/calls/join/${inviteCode.value}`, {
      headers: {
        Authorization: `Bearer ${authStore.accessToken}`
      }
    })

    if (fetchError.value) {
      error.value = fetchError.value.data?.message || 'Failed to load room info'
      return
    }

    roomInfo.value = data.value as typeof roomInfo.value
  } catch (e) {
    error.value = 'Failed to load room info'
  } finally {
    isLoading.value = false
  }
})

async function joinCall() {
  if (isJoining.value) return

  isJoining.value = true
  error.value = null

  try {
    const call = await callStore.joinRoom(inviteCode.value)
    if (call) {
      router.push(`/call/${call.id}`)
    }
  } catch (e: any) {
    error.value = e.message || 'Failed to join call'
    isJoining.value = false
  }
}

useHead({
  title: computed(() => roomInfo.value?.roomName ? `Join ${roomInfo.value.roomName}` : 'Join Call')
})
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-neutral-900 p-4">
    <div class="w-full max-w-md">
      <!-- Loading state -->
      <div v-if="isLoading" class="text-center">
        <UIcon name="i-heroicons-arrow-path" class="w-12 h-12 animate-spin text-neutral-400 mx-auto" />
        <p class="mt-4 text-neutral-400">Loading room info...</p>
      </div>

      <!-- Error state -->
      <div v-else-if="error && !roomInfo" class="text-center">
        <div class="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mx-auto">
          <UIcon name="i-heroicons-exclamation-triangle" class="w-10 h-10 text-red-500" />
        </div>
        <h1 class="mt-6 text-2xl font-bold text-white">Unable to Join</h1>
        <p class="mt-2 text-neutral-400">{{ error }}</p>
        <div class="mt-8">
          <NuxtLink to="/">
            <UButton variant="outline" size="lg">
              Go Home
            </UButton>
          </NuxtLink>
        </div>
      </div>

      <!-- Room info -->
      <div v-else-if="roomInfo" class="text-center">
        <div class="w-20 h-20 rounded-full bg-primary-500/20 flex items-center justify-center mx-auto">
          <UIcon
            :name="roomInfo.type === 'VIDEO' ? 'i-heroicons-video-camera' : 'i-heroicons-phone'"
            class="w-10 h-10 text-primary-500"
          />
        </div>

        <h1 class="mt-6 text-2xl font-bold text-white">{{ roomInfo.roomName }}</h1>

        <p class="mt-2 text-neutral-400">
          Hosted by {{ roomInfo.initiator.displayName || roomInfo.initiator.username }}
        </p>

        <div class="mt-4 flex items-center justify-center gap-2 text-neutral-400">
          <UIcon name="i-heroicons-users" class="w-5 h-5" />
          <span>{{ roomInfo.participantCount }} participant{{ roomInfo.participantCount !== 1 ? 's' : '' }} in call</span>
        </div>

        <!-- Error message -->
        <div v-if="error" class="mt-6 p-4 rounded-lg bg-red-500/20 text-red-400">
          {{ error }}
        </div>

        <!-- Join button -->
        <div class="mt-8 space-y-4">
          <UButton
            size="lg"
            block
            :loading="isJoining"
            :disabled="isJoining"
            @click="joinCall"
          >
            <UIcon :name="roomInfo.type === 'VIDEO' ? 'i-heroicons-video-camera' : 'i-heroicons-phone'" class="w-5 h-5 mr-2" />
            Join {{ roomInfo.type === 'VIDEO' ? 'Video' : 'Voice' }} Call
          </UButton>

          <NuxtLink to="/">
            <UButton variant="ghost" size="lg" block>
              Cancel
            </UButton>
          </NuxtLink>
        </div>

        <!-- Camera/mic preview hint -->
        <p class="mt-6 text-sm text-neutral-500">
          You'll be asked to allow camera and microphone access
        </p>
      </div>
    </div>
  </div>
</template>
