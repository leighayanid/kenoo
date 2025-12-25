<script setup lang="ts">
useHead({
  title: 'Notification Settings'
})

const router = useRouter()
const toast = useToast()

// Notification settings
const notificationsEnabled = ref(true)
const soundEnabled = ref(true)
const vibrationEnabled = ref(true)
const desktopNotifications = ref(true)
const showPreview = ref(true)
const notificationSound = ref('default')

// Message notifications
const messageNotifications = ref(true)
const groupNotifications = ref(true)
const mentionNotifications = ref(true)

// Call notifications
const callNotifications = ref(true)
const missedCallNotifications = ref(true)
const callRingtone = ref('default')

// Quiet hours
const quietHoursEnabled = ref(false)
const quietHoursStart = ref('22:00')
const quietHoursEnd = ref('08:00')

const isSaving = ref(false)

// Notification sound options
const soundOptions = [
  { label: 'Default', value: 'default' },
  { label: 'Gentle', value: 'gentle' },
  { label: 'Alert', value: 'alert' },
  { label: 'None', value: 'none' }
]

// Request notification permission
async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    toast.add({
      title: 'Not supported',
      description: 'Your browser doesn\'t support notifications',
      color: 'red'
    })
    return
  }

  if (Notification.permission === 'granted') {
    toast.add({
      title: 'Already enabled',
      description: 'Notifications are already enabled',
      color: 'green'
    })
    return
  }

  const permission = await Notification.requestPermission()

  if (permission === 'granted') {
    toast.add({
      title: 'Notifications enabled',
      description: 'You will now receive notifications',
      color: 'green'
    })
    desktopNotifications.value = true
  } else {
    toast.add({
      title: 'Permission denied',
      description: 'Notifications are blocked. Enable them in your browser settings.',
      color: 'red'
    })
    desktopNotifications.value = false
  }
}

// Test notification
function testNotification() {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Keno', {
      body: 'This is a test notification',
      icon: '/icon.png',
      badge: '/badge.png'
    })
  } else {
    toast.add({
      title: 'Enable notifications first',
      description: 'Please enable desktop notifications to test',
      color: 'orange'
    })
  }
}

// Save notification settings
async function saveNotificationSettings() {
  isSaving.value = true
  try {
    // TODO: Save to API or local storage
    await new Promise(resolve => setTimeout(resolve, 1000))

    toast.add({
      title: 'Settings saved',
      description: 'Your notification preferences have been updated',
      color: 'green'
    })
  } catch (error) {
    toast.add({
      title: 'Failed to save',
      description: 'Please try again',
      color: 'red'
    })
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <div class="h-full overflow-y-auto">
    <div class="max-w-2xl mx-auto p-6">
      <!-- Header -->
      <div class="flex items-center gap-4 mb-6">
        <UButton
          icon="i-heroicons-arrow-left"
          variant="ghost"
          @click="router.push('/settings')"
        />
        <h1 class="text-2xl font-bold text-neutral-900 dark:text-white">Notification Settings</h1>
      </div>

      <div class="space-y-6">
        <!-- General Notifications -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-bell" class="w-5 h-5" />
              <h2 class="text-lg font-semibold">General</h2>
            </div>
          </template>

          <div class="space-y-4">
            <!-- Master Toggle -->
            <div class="flex items-start justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800">
              <div class="flex-1">
                <p class="font-medium text-neutral-900 dark:text-white">Enable Notifications</p>
                <p class="text-sm text-neutral-600 dark:text-neutral-400">
                  Master switch for all notifications
                </p>
              </div>
              <UToggle v-model="notificationsEnabled" size="lg" />
            </div>

            <!-- Sound -->
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-neutral-900 dark:text-white">Sound</p>
                <p class="text-sm text-neutral-600 dark:text-neutral-400">
                  Play notification sounds
                </p>
              </div>
              <UToggle v-model="soundEnabled" :disabled="!notificationsEnabled" />
            </div>

            <!-- Vibration -->
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-neutral-900 dark:text-white">Vibration</p>
                <p class="text-sm text-neutral-600 dark:text-neutral-400">
                  Vibrate on notifications (mobile)
                </p>
              </div>
              <UToggle v-model="vibrationEnabled" :disabled="!notificationsEnabled" />
            </div>

            <!-- Desktop Notifications -->
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-neutral-900 dark:text-white">Desktop Notifications</p>
                <p class="text-sm text-neutral-600 dark:text-neutral-400">
                  Show notifications on desktop
                </p>
                <UButton
                  v-if="!desktopNotifications"
                  variant="ghost"
                  size="xs"
                  class="mt-2"
                  @click="requestNotificationPermission"
                >
                  Enable
                </UButton>
              </div>
              <UToggle
                v-model="desktopNotifications"
                :disabled="!notificationsEnabled"
                @click="requestNotificationPermission"
              />
            </div>

            <!-- Show Preview -->
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-neutral-900 dark:text-white">Message Preview</p>
                <p class="text-sm text-neutral-600 dark:text-neutral-400">
                  Show message content in notifications
                </p>
              </div>
              <UToggle v-model="showPreview" :disabled="!notificationsEnabled" />
            </div>

            <!-- Notification Sound -->
            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                Notification Sound
              </label>
              <USelectMenu
                v-model="notificationSound"
                :options="soundOptions"
                option-attribute="label"
                value-attribute="value"
                :disabled="!notificationsEnabled || !soundEnabled"
              />
            </div>
          </div>
        </UCard>

        <!-- Message Notifications -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-chat-bubble-left-right" class="w-5 h-5" />
              <h2 class="text-lg font-semibold">Messages</h2>
            </div>
          </template>

          <div class="space-y-4">
            <!-- Direct Messages -->
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-neutral-900 dark:text-white">Direct Messages</p>
                <p class="text-sm text-neutral-600 dark:text-neutral-400">
                  Notify for 1:1 conversations
                </p>
              </div>
              <UToggle v-model="messageNotifications" :disabled="!notificationsEnabled" />
            </div>

            <!-- Group Messages -->
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-neutral-900 dark:text-white">Group Messages</p>
                <p class="text-sm text-neutral-600 dark:text-neutral-400">
                  Notify for group conversations
                </p>
              </div>
              <UToggle v-model="groupNotifications" :disabled="!notificationsEnabled" />
            </div>

            <!-- Mentions -->
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-neutral-900 dark:text-white">Mentions & Replies</p>
                <p class="text-sm text-neutral-600 dark:text-neutral-400">
                  Notify when someone mentions you
                </p>
              </div>
              <UToggle v-model="mentionNotifications" :disabled="!notificationsEnabled" />
            </div>
          </div>
        </UCard>

        <!-- Call Notifications -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-phone" class="w-5 h-5" />
              <h2 class="text-lg font-semibold">Calls</h2>
            </div>
          </template>

          <div class="space-y-4">
            <!-- Incoming Calls -->
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-neutral-900 dark:text-white">Incoming Calls</p>
                <p class="text-sm text-neutral-600 dark:text-neutral-400">
                  Ring for incoming calls
                </p>
              </div>
              <UToggle v-model="callNotifications" :disabled="!notificationsEnabled" />
            </div>

            <!-- Missed Calls -->
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-neutral-900 dark:text-white">Missed Calls</p>
                <p class="text-sm text-neutral-600 dark:text-neutral-400">
                  Notify about missed calls
                </p>
              </div>
              <UToggle v-model="missedCallNotifications" :disabled="!notificationsEnabled" />
            </div>

            <!-- Ringtone -->
            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                Ringtone
              </label>
              <USelectMenu
                v-model="callRingtone"
                :options="soundOptions"
                option-attribute="label"
                value-attribute="value"
                :disabled="!notificationsEnabled || !callNotifications"
              />
            </div>
          </div>
        </UCard>

        <!-- Quiet Hours -->
        <UCard>
          <template #header>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <UIcon name="i-heroicons-moon" class="w-5 h-5" />
                <h2 class="text-lg font-semibold">Quiet Hours</h2>
              </div>
              <UToggle v-model="quietHoursEnabled" :disabled="!notificationsEnabled" />
            </div>
          </template>

          <div v-if="quietHoursEnabled" class="space-y-4">
            <p class="text-sm text-neutral-600 dark:text-neutral-400">
              Mute notifications during specific hours
            </p>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Start Time
                </label>
                <UInput
                  v-model="quietHoursStart"
                  type="time"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  End Time
                </label>
                <UInput
                  v-model="quietHoursEnd"
                  type="time"
                />
              </div>
            </div>
          </div>
        </UCard>

        <!-- Test Notification -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-beaker" class="w-5 h-5" />
              <h2 class="text-lg font-semibold">Test</h2>
            </div>
          </template>

          <div class="flex items-center justify-between">
            <p class="text-sm text-neutral-600 dark:text-neutral-400">
              Send a test notification to see how it looks
            </p>
            <UButton
              variant="outline"
              @click="testNotification"
            >
              Test Notification
            </UButton>
          </div>
        </UCard>

        <!-- Save Button -->
        <UButton
          :loading="isSaving"
          color="violet"
          size="lg"
          block
          @click="saveNotificationSettings"
        >
          Save Notification Settings
        </UButton>
      </div>
    </div>
  </div>
</template>
