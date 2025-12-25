<script setup lang="ts">
useHead({
  title: 'Settings'
})

const authStore = useAuthStore()

const settingsSections = [
  {
    title: 'Account',
    items: [
      { icon: 'i-heroicons-user', label: 'Profile', to: '/settings/profile', description: 'Update your profile information' },
      { icon: 'i-heroicons-key', label: 'Password & Security', to: '/settings/security', description: 'Change password, 2FA, sessions' },
      { icon: 'i-heroicons-device-phone-mobile', label: 'Devices', to: '/settings/devices', description: 'Manage your active sessions' }
    ]
  },
  {
    title: 'Privacy',
    items: [
      { icon: 'i-heroicons-shield-check', label: 'Privacy', to: '/settings/privacy', description: 'Who can see your status and info' },
      { icon: 'i-heroicons-lock-closed', label: 'Encryption', to: '/settings/encryption', description: 'E2E encryption settings and keys' },
      { icon: 'i-heroicons-clock', label: 'Disappearing Messages', to: '/settings/disappearing', description: 'Set default message timer' }
    ]
  },
  {
    title: 'AI Features',
    items: [
      { icon: 'i-heroicons-cpu-chip', label: 'AI Assistant', to: '/settings/ai', description: 'Smart replies, summaries, translation' },
      { icon: 'i-heroicons-microphone', label: 'Transcription', to: '/settings/transcription', description: 'Call transcription settings' },
      { icon: 'i-heroicons-language', label: 'Translation', to: '/settings/translation', description: 'Auto-translate preferences' }
    ]
  },
  {
    title: 'Appearance',
    items: [
      { icon: 'i-heroicons-paint-brush', label: 'Theme', to: '/settings/theme', description: 'Light, dark, or system' },
      { icon: 'i-heroicons-bell', label: 'Notifications', to: '/settings/notifications', description: 'Sounds and notification preferences' },
      { icon: 'i-heroicons-photo', label: 'Chat Background', to: '/settings/background', description: 'Customize chat appearance' }
    ]
  },
  {
    title: 'Data & Storage',
    items: [
      { icon: 'i-heroicons-cloud-arrow-down', label: 'Data Usage', to: '/settings/data', description: 'Media download settings' },
      { icon: 'i-heroicons-archive-box', label: 'Storage', to: '/settings/storage', description: 'Manage local storage' },
      { icon: 'i-heroicons-arrow-down-tray', label: 'Export Data', to: '/settings/export', description: 'Download your data' }
    ]
  }
]

async function handleLogout() {
  await authStore.logout()
}
</script>

<template>
  <div class="h-full overflow-y-auto nexus-scrollbar">
    <div class="max-w-2xl mx-auto p-6">
      <h1 class="text-2xl font-bold text-neutral-900 dark:text-white mb-6">Settings</h1>

      <!-- User Profile Card -->
      <UCard class="mb-6">
        <div class="flex items-center gap-4">
          <UAvatar
            :src="authStore.user?.avatar"
            :alt="authStore.user?.displayName || authStore.user?.username"
            size="xl"
          />
          <div class="flex-1">
            <h2 class="text-lg font-semibold text-neutral-900 dark:text-white">
              {{ authStore.user?.displayName || authStore.user?.username }}
            </h2>
            <p class="text-neutral-500">@{{ authStore.user?.username }}</p>
            <p class="text-sm text-neutral-400">{{ authStore.user?.email }}</p>
          </div>
          <UButton to="/settings/profile" variant="outline">
            Edit Profile
          </UButton>
        </div>
      </UCard>

      <!-- Settings Sections -->
      <div class="space-y-6">
        <div v-for="section in settingsSections" :key="section.title">
          <h3 class="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3">
            {{ section.title }}
          </h3>
          <UCard>
            <div class="divide-y divide-neutral-100 dark:divide-neutral-800 -m-4">
              <NuxtLink
                v-for="item in section.items"
                :key="item.to"
                :to="item.to"
                class="flex items-center gap-4 p-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
              >
                <div class="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <UIcon :name="item.icon" class="w-5 h-5 text-primary-600" />
                </div>
                <div class="flex-1 min-w-0">
                  <p class="font-medium text-neutral-900 dark:text-white">{{ item.label }}</p>
                  <p class="text-sm text-neutral-500 truncate">{{ item.description }}</p>
                </div>
                <UIcon name="i-heroicons-chevron-right" class="w-5 h-5 text-neutral-400" />
              </NuxtLink>
            </div>
          </UCard>
        </div>
      </div>

      <!-- Logout Button -->
      <div class="mt-8">
        <UButton
          color="red"
          variant="soft"
          block
          size="lg"
          icon="i-heroicons-arrow-right-on-rectangle"
          @click="handleLogout"
        >
          Sign Out
        </UButton>
      </div>

      <!-- App Info -->
      <div class="mt-8 text-center text-sm text-neutral-400">
        <p>Keno v0.1.0</p>
        <p class="mt-1">End-to-End Encrypted • AI-Powered • WebRTC Calls</p>
      </div>
    </div>
  </div>
</template>
