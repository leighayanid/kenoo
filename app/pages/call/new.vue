<script setup lang="ts">
import type { CallType } from '~~/shared/types'

definePageMeta({
  layout: 'default',
  middleware: 'auth'
})

const router = useRouter()
const callStore = useCallStore()

const callType = ref<CallType>('VIDEO')
const roomName = ref('')
const isCreating = ref(false)
const error = ref<string | null>(null)
const createdRoom = ref<{
  id: string
  inviteCode: string
  inviteLink: string
} | null>(null)

async function createRoom() {
  if (isCreating.value) return

  isCreating.value = true
  error.value = null

  try {
    const call = await callStore.createRoom(callType.value, roomName.value || undefined)
    if (call) {
      createdRoom.value = {
        id: call.id,
        inviteCode: call.inviteCode!,
        inviteLink: call.inviteLink
      }
    }
  } catch (e: any) {
    error.value = e.message || 'Failed to create room'
  } finally {
    isCreating.value = false
  }
}

function goToCall() {
  if (createdRoom.value) {
    router.push(`/call/${createdRoom.value.id}`)
  }
}

const fullInviteLink = computed(() => {
  if (!createdRoom.value) return ''
  return `${window.location.origin}${createdRoom.value.inviteLink}`
})

const isCopied = ref(false)

async function copyLink() {
  try {
    await navigator.clipboard.writeText(fullInviteLink.value)
    isCopied.value = true
    setTimeout(() => {
      isCopied.value = false
    }, 2000)
  } catch {
    // Fallback for older browsers
    const textArea = document.createElement('textarea')
    textArea.value = fullInviteLink.value
    document.body.appendChild(textArea)
    textArea.select()
    document.execCommand('copy')
    document.body.removeChild(textArea)
    isCopied.value = true
    setTimeout(() => {
      isCopied.value = false
    }, 2000)
  }
}

useHead({
  title: 'Create Call Room'
})
</script>

<template>
  <div class="max-w-lg mx-auto p-6">
    <h1 class="text-2xl font-bold text-neutral-900 dark:text-white mb-6">
      Create Call Room
    </h1>

    <!-- Create form -->
    <div v-if="!createdRoom" class="space-y-6">
      <div>
        <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
          Room Name (optional)
        </label>
        <UInput
          v-model="roomName"
          placeholder="My Meeting Room"
          size="lg"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
          Call Type
        </label>
        <div class="flex gap-4">
          <UButton
            size="lg"
            :variant="callType === 'VIDEO' ? 'solid' : 'outline'"
            @click="callType = 'VIDEO'"
          >
            <UIcon name="i-heroicons-video-camera" class="w-5 h-5 mr-2" />
            Video Call
          </UButton>
          <UButton
            size="lg"
            :variant="callType === 'VOICE' ? 'solid' : 'outline'"
            @click="callType = 'VOICE'"
          >
            <UIcon name="i-heroicons-phone" class="w-5 h-5 mr-2" />
            Voice Call
          </UButton>
        </div>
      </div>

      <!-- Error message -->
      <div v-if="error" class="p-4 rounded-lg bg-red-500/20 text-red-600 dark:text-red-400">
        {{ error }}
      </div>

      <UButton
        size="lg"
        block
        :loading="isCreating"
        :disabled="isCreating"
        @click="createRoom"
      >
        Create Room & Get Link
      </UButton>
    </div>

    <!-- Room created -->
    <div v-else class="space-y-6">
      <div class="p-6 rounded-xl bg-green-500/10 border border-green-500/20 text-center">
        <div class="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
          <UIcon name="i-heroicons-check-circle" class="w-8 h-8 text-green-500" />
        </div>
        <h2 class="mt-4 text-xl font-semibold text-neutral-900 dark:text-white">
          Room Created!
        </h2>
        <p class="mt-2 text-neutral-600 dark:text-neutral-400">
          Share this link with others to invite them
        </p>
      </div>

      <!-- Invite link -->
      <div>
        <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
          Invite Link
        </label>
        <div class="flex gap-2">
          <UInput
            :model-value="fullInviteLink"
            readonly
            size="lg"
            class="flex-1"
          />
          <UButton
            size="lg"
            :color="isCopied ? 'green' : 'primary'"
            @click="copyLink"
          >
            <UIcon
              :name="isCopied ? 'i-heroicons-check' : 'i-heroicons-clipboard-document'"
              class="w-5 h-5"
            />
          </UButton>
        </div>
        <p v-if="isCopied" class="mt-2 text-sm text-green-600 dark:text-green-400">
          Link copied to clipboard!
        </p>
      </div>

      <div class="flex gap-4">
        <UButton
          size="lg"
          block
          @click="goToCall"
        >
          <UIcon name="i-heroicons-arrow-right" class="w-5 h-5 mr-2" />
          Enter Room
        </UButton>
      </div>

      <UButton
        variant="ghost"
        block
        @click="createdRoom = null; roomName = ''"
      >
        Create Another Room
      </UButton>
    </div>
  </div>
</template>
