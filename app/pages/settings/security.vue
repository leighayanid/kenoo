<script setup lang="ts">
useHead({
  title: 'Password & Security'
})

const authStore = useAuthStore()
const toast = useToast()
const router = useRouter()

// Password change form
const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const isChangingPassword = ref(false)

// Sessions
const sessions = ref([])
const isLoadingSessions = ref(false)

// Load active sessions on mount
onMounted(async () => {
  await loadSessions()
})

async function loadSessions() {
  isLoadingSessions.value = true
  try {
    const data = await $fetch('/api/auth/sessions', {
      headers: {
        Authorization: `Bearer ${authStore.accessToken}`
      }
    })
    sessions.value = data
  } catch (error) {
    console.error('Failed to load sessions:', error)
  } finally {
    isLoadingSessions.value = false
  }
}

// Change password
async function changePassword() {
  if (newPassword.value !== confirmPassword.value) {
    toast.add({
      title: 'Passwords do not match',
      description: 'Please make sure both passwords are identical',
      color: 'red'
    })
    return
  }

  if (newPassword.value.length < 8) {
    toast.add({
      title: 'Password too short',
      description: 'Password must be at least 8 characters long',
      color: 'red'
    })
    return
  }

  isChangingPassword.value = true
  try {
    await $fetch('/api/auth/change-password', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authStore.accessToken}`
      },
      body: {
        currentPassword: currentPassword.value,
        newPassword: newPassword.value
      }
    })

    toast.add({
      title: 'Password changed',
      description: 'Your password has been successfully updated',
      color: 'green'
    })

    // Reset form
    currentPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
  } catch (error: any) {
    toast.add({
      title: 'Failed to change password',
      description: error.data?.message || 'Please check your current password',
      color: 'red'
    })
  } finally {
    isChangingPassword.value = false
  }
}

// Revoke session
async function revokeSession(sessionId: string) {
  try {
    await $fetch(`/api/auth/sessions/${sessionId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${authStore.accessToken}`
      }
    })

    toast.add({
      title: 'Session revoked',
      description: 'The session has been terminated',
      color: 'green'
    })

    await loadSessions()
  } catch (error) {
    toast.add({
      title: 'Failed to revoke session',
      description: 'Please try again',
      color: 'red'
    })
  }
}

// Revoke all other sessions
async function revokeAllOtherSessions() {
  try {
    await $fetch('/api/auth/sessions/revoke-all', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authStore.accessToken}`
      }
    })

    toast.add({
      title: 'All sessions revoked',
      description: 'You have been logged out from all other devices',
      color: 'green'
    })

    await loadSessions()
  } catch (error) {
    toast.add({
      title: 'Failed to revoke sessions',
      description: 'Please try again',
      color: 'red'
    })
  }
}

// Format date
function formatDate(date: string) {
  return new Date(date).toLocaleString()
}

// Get device icon
function getDeviceIcon(deviceType: string) {
  switch (deviceType) {
    case 'desktop':
      return 'i-heroicons-computer-desktop'
    case 'mobile':
      return 'i-heroicons-device-phone-mobile'
    case 'tablet':
      return 'i-heroicons-device-tablet'
    default:
      return 'i-heroicons-globe-alt'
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
        <h1 class="text-2xl font-bold text-neutral-900 dark:text-white">Password & Security</h1>
      </div>

      <div class="space-y-6">
        <!-- Change Password -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-key" class="w-5 h-5" />
              <h2 class="text-lg font-semibold">Change Password</h2>
            </div>
          </template>

          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Current Password
              </label>
              <UInput
                v-model="currentPassword"
                type="password"
                placeholder="Enter current password"
                icon="i-heroicons-lock-closed"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                New Password
              </label>
              <UInput
                v-model="newPassword"
                type="password"
                placeholder="Enter new password"
                icon="i-heroicons-lock-closed"
              />
              <p class="mt-1 text-xs text-neutral-500">At least 8 characters</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Confirm New Password
              </label>
              <UInput
                v-model="confirmPassword"
                type="password"
                placeholder="Confirm new password"
                icon="i-heroicons-lock-closed"
              />
            </div>

            <UButton
              :loading="isChangingPassword"
              :disabled="!currentPassword || !newPassword || !confirmPassword"
              color="violet"
              block
              @click="changePassword"
            >
              Update Password
            </UButton>
          </div>
        </UCard>

        <!-- Active Sessions -->
        <UCard>
          <template #header>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <UIcon name="i-heroicons-device-phone-mobile" class="w-5 h-5" />
                <h2 class="text-lg font-semibold">Active Sessions</h2>
              </div>
              <UButton
                v-if="sessions.length > 1"
                variant="ghost"
                color="red"
                size="sm"
                @click="revokeAllOtherSessions"
              >
                Revoke All
              </UButton>
            </div>
          </template>

          <div v-if="isLoadingSessions" class="text-center py-8">
            <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin text-neutral-400 mx-auto" />
          </div>

          <div v-else-if="sessions.length === 0" class="text-center py-8 text-neutral-500">
            No active sessions
          </div>

          <div v-else class="divide-y divide-neutral-100 dark:divide-neutral-800 -m-4">
            <div
              v-for="session in sessions"
              :key="session.id"
              class="p-4 flex items-start gap-4"
            >
              <div class="w-10 h-10 rounded-lg bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center flex-shrink-0">
                <UIcon :name="getDeviceIcon(session.deviceType)" class="w-5 h-5 text-violet-600" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between">
                  <div>
                    <p class="font-medium text-neutral-900 dark:text-white">
                      {{ session.deviceName }}
                      <span v-if="session.isCurrent" class="ml-2 text-xs px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                        Current
                      </span>
                    </p>
                    <p class="text-sm text-neutral-600 dark:text-neutral-400">
                      {{ session.deviceType }} • {{ session.ipAddress }}
                    </p>
                    <p class="text-xs text-neutral-500 mt-1">
                      Last active: {{ formatDate(session.lastActive) }}
                    </p>
                  </div>
                  <UButton
                    v-if="!session.isCurrent"
                    variant="ghost"
                    color="red"
                    size="sm"
                    icon="i-heroicons-x-mark"
                    @click="revokeSession(session.id)"
                  />
                </div>
              </div>
            </div>
          </div>
        </UCard>

        <!-- Security Tips -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-shield-check" class="w-5 h-5" />
              <h2 class="text-lg font-semibold">Security Tips</h2>
            </div>
          </template>

          <ul class="space-y-3 text-sm text-neutral-600 dark:text-neutral-400">
            <li class="flex gap-2">
              <UIcon name="i-heroicons-check-circle" class="w-5 h-5 text-green-500 flex-shrink-0" />
              <span>Use a strong, unique password for your account</span>
            </li>
            <li class="flex gap-2">
              <UIcon name="i-heroicons-check-circle" class="w-5 h-5 text-green-500 flex-shrink-0" />
              <span>Regularly review and revoke unused sessions</span>
            </li>
            <li class="flex gap-2">
              <UIcon name="i-heroicons-check-circle" class="w-5 h-5 text-green-500 flex-shrink-0" />
              <span>Never share your password with anyone</span>
            </li>
            <li class="flex gap-2">
              <UIcon name="i-heroicons-check-circle" class="w-5 h-5 text-green-500 flex-shrink-0" />
              <span>Enable end-to-end encryption for sensitive conversations</span>
            </li>
          </ul>
        </UCard>
      </div>
    </div>
  </div>
</template>
