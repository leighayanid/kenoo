<script setup lang="ts">
import type { Message, CallType } from '~~/shared/types'

const route = useRoute()
const router = useRouter()
const chatStore = useChatStore()
const authStore = useAuthStore()
const callStore = useCallStore()

const conversationId = computed(() => route.params.id as string)

// Set active conversation
onMounted(() => {
  chatStore.setActiveConversation(conversationId.value)
})

watch(conversationId, (newId) => {
  chatStore.setActiveConversation(newId)
})

const conversation = computed(() => chatStore.activeConversation)
const messages = computed(() => chatStore.activeMessages)
const typingUsers = computed(() => chatStore.getTypingUsers(conversationId.value))

// Message input
const messageInput = ref('')
const isSubmitting = ref(false)
const messagesContainer = ref<HTMLElement | null>(null)

async function sendMessage() {
  if (!messageInput.value.trim() || isSubmitting.value) return

  isSubmitting.value = true
  const content = messageInput.value
  messageInput.value = ''

  try {
    await chatStore.sendMessage(conversationId.value, content)
    scrollToBottom()
  } catch (error) {
    messageInput.value = content
    console.error('Failed to send message:', error)
  } finally {
    isSubmitting.value = false
  }
}

function scrollToBottom() {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

function formatMessageTime(date: Date | string): string {
  return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function isOwnMessage(message: Message): boolean {
  return message.senderId === authStore.currentUserId
}

function shouldShowAvatar(message: Message, index: number): boolean {
  if (isOwnMessage(message)) return false
  if (index === messages.value.length - 1) return true

  const nextMessage = messages.value[index + 1]
  return nextMessage?.senderId !== message.senderId
}

function shouldShowDate(message: Message, index: number): boolean {
  if (index === 0) return true

  const prevMessage = messages.value[index - 1]
  const prevDate = new Date(prevMessage.createdAt).toDateString()
  const currDate = new Date(message.createdAt).toDateString()

  return prevDate !== currDate
}

function formatDate(date: Date | string): string {
  const d = new Date(date)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (d.toDateString() === today.toDateString()) {
    return 'Today'
  } else if (d.toDateString() === yesterday.toDateString()) {
    return 'Yesterday'
  } else {
    return d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })
  }
}

// Get conversation display info
const conversationName = computed(() => {
  if (!conversation.value) return ''
  if (conversation.value.name) return conversation.value.name

  const otherMember = conversation.value.members?.find(m => m.userId !== authStore.currentUserId)
  return otherMember?.user?.displayName || otherMember?.user?.username || 'Unknown'
})

const conversationStatus = computed(() => {
  if (!conversation.value || conversation.value.type !== 'DIRECT') return ''

  const otherMember = conversation.value.members?.find(m => m.userId !== authStore.currentUserId)
  const status = otherMember?.user?.status

  if (status === 'ONLINE') return 'Online'
  if (status === 'AWAY') return 'Away'
  if (status === 'BUSY') return 'Busy'
  return 'Offline'
})

// Call handling
const isInitiatingCall = ref(false)

async function initiateCall(type: CallType) {
  if (isInitiatingCall.value) return

  isInitiatingCall.value = true
  try {
    const call = await callStore.initiateCall(conversationId.value, type)
    if (call) {
      router.push(`/call/${call.id}`)
    }
  } catch (error) {
    console.error('Failed to initiate call:', error)
  } finally {
    isInitiatingCall.value = false
  }
}

useHead({
  title: computed(() => conversationName.value || 'Chat')
})
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- Chat Header -->
    <div class="flex items-center gap-4 px-6 py-4 border-b border-white/10 glass-strong">
      <NuxtLink to="/chats" class="lg:hidden">
        <button class="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors">
          <UIcon name="i-heroicons-arrow-left" class="w-5 h-5 text-zinc-400" />
        </button>
      </NuxtLink>

      <div class="relative">
        <UAvatar
          :src="conversation?.avatar"
          :alt="conversationName"
          size="md"
          class="ring-2 ring-white/10"
        />
        <div class="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#0a0a0a]" />
      </div>

      <div class="flex-1 min-w-0">
        <h2 class="font-display font-semibold text-white truncate">
          {{ conversationName }}
        </h2>
        <p v-if="typingUsers.length > 0" class="text-sm text-violet-400">
          {{ typingUsers.map(t => t.username).join(', ') }} is typing...
        </p>
        <p v-else class="text-sm text-zinc-500">
          {{ conversationStatus }}
        </p>
      </div>

      <div class="flex items-center gap-1">
        <button
          :disabled="isInitiatingCall"
          class="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center transition-colors disabled:opacity-50"
          @click="initiateCall('VOICE')"
        >
          <UIcon v-if="isInitiatingCall" name="i-heroicons-arrow-path" class="w-5 h-5 text-zinc-400 animate-spin" />
          <UIcon v-else name="i-heroicons-phone" class="w-5 h-5 text-zinc-400" />
        </button>
        <button
          :disabled="isInitiatingCall"
          class="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center transition-colors disabled:opacity-50"
          @click="initiateCall('VIDEO')"
        >
          <UIcon name="i-heroicons-video-camera" class="w-5 h-5 text-zinc-400" />
        </button>
        <button class="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center transition-colors">
          <UIcon name="i-heroicons-information-circle" class="w-5 h-5 text-zinc-400" />
        </button>
      </div>
    </div>

    <!-- Messages -->
    <div
      ref="messagesContainer"
      class="flex-1 overflow-y-auto p-6 space-y-4 nexus-scrollbar"
    >
      <div v-if="chatStore.isLoadingMessages" class="flex justify-center py-12">
        <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin text-zinc-600" />
      </div>

      <template v-else>
        <template v-for="(message, index) in messages" :key="message.id">
          <!-- Date separator -->
          <div v-if="shouldShowDate(message, index)" class="flex items-center gap-4 py-4">
            <div class="flex-1 h-px bg-white/10" />
            <span class="text-xs text-zinc-500 font-medium px-3 py-1 rounded-full bg-white/5">
              {{ formatDate(message.createdAt) }}
            </span>
            <div class="flex-1 h-px bg-white/10" />
          </div>

          <!-- Message -->
          <div
            class="flex gap-3"
            :class="isOwnMessage(message) ? 'justify-end' : 'justify-start'"
          >
            <!-- Avatar for others' messages -->
            <div v-if="!isOwnMessage(message)" class="w-8 shrink-0">
              <UAvatar
                v-if="shouldShowAvatar(message, index)"
                :src="message.sender?.avatar"
                :alt="message.sender?.displayName || message.sender?.username"
                size="sm"
                class="ring-2 ring-white/10"
              />
            </div>

            <!-- Message content -->
            <div
              class="max-w-[75%] rounded-2xl px-4 py-3"
              :class="isOwnMessage(message)
                ? 'bg-gradient-to-r from-violet-600 to-purple-600 rounded-br-sm'
                : 'glass rounded-bl-sm'"
            >
              <!-- Sender name for group chats -->
              <p
                v-if="!isOwnMessage(message) && conversation?.type === 'GROUP'"
                class="text-xs font-medium text-violet-400 mb-1"
              >
                {{ message.sender?.displayName || message.sender?.username }}
              </p>

              <!-- Message content -->
              <p v-if="message.isDeleted" class="italic text-zinc-400">
                Message deleted
              </p>
              <p v-else class="whitespace-pre-wrap break-words" :class="isOwnMessage(message) ? 'text-white' : 'text-zinc-100'">
                {{ message.content }}
              </p>

              <!-- Message meta -->
              <div class="flex items-center justify-end gap-1.5 mt-1.5">
                <span
                  class="text-xs"
                  :class="isOwnMessage(message) ? 'text-white/60' : 'text-zinc-500'"
                >
                  {{ formatMessageTime(message.createdAt) }}
                </span>
                <span v-if="message.isEdited" class="text-xs text-zinc-500">(edited)</span>
                <UIcon
                  v-if="isOwnMessage(message)"
                  name="i-heroicons-check"
                  class="w-3.5 h-3.5 text-white/60"
                />
              </div>
            </div>
          </div>
        </template>
      </template>
    </div>

    <!-- Typing indicator -->
    <div v-if="typingUsers.length > 0" class="px-6 py-3 border-t border-white/5">
      <div class="flex items-center gap-3 text-zinc-500">
        <div class="flex gap-1">
          <span class="typing-dot" />
          <span class="typing-dot" />
          <span class="typing-dot" />
        </div>
        <span class="text-sm">{{ typingUsers.map(t => t.username).join(', ') }} is typing...</span>
      </div>
    </div>

    <!-- Message Input -->
    <div class="p-4 border-t border-white/10">
      <form @submit.prevent="sendMessage" class="flex items-end gap-3">
        <div class="flex gap-1">
          <button type="button" class="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center transition-colors">
            <UIcon name="i-heroicons-plus" class="w-5 h-5 text-zinc-400" />
          </button>
          <button type="button" class="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center transition-colors">
            <UIcon name="i-heroicons-face-smile" class="w-5 h-5 text-zinc-400" />
          </button>
        </div>

        <div class="flex-1 relative">
          <textarea
            v-model="messageInput"
            placeholder="Type a message..."
            rows="1"
            class="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all resize-none"
            @keydown.enter.exact.prevent="sendMessage"
          />
        </div>

        <button
          type="submit"
          :disabled="!messageInput.trim() || isSubmitting"
          class="w-10 h-10 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-violet-500/25"
        >
          <UIcon v-if="isSubmitting" name="i-heroicons-arrow-path" class="w-5 h-5 text-white animate-spin" />
          <UIcon v-else name="i-heroicons-paper-airplane" class="w-5 h-5 text-white" />
        </button>
      </form>
    </div>
  </div>
</template>
