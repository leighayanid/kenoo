<script setup lang="ts">
useHead({
  title: 'Privacy Settings'
})

const authStore = useAuthStore()
const toast = useToast()
const router = useRouter()

// Privacy settings
const whoCanSeeStatus = ref('everyone') // everyone, contacts, nobody
const whoCanSeeProfilePhoto = ref('everyone')
const whoCanSeeAbout = ref('everyone')
const whoCanSeeLastSeen = ref('everyone')
const readReceipts = ref(true)
const typingIndicators = ref(true)
const onlineStatus = ref(true)

const isSaving = ref(false)

// Load privacy settings
onMounted(async () => {
  // TODO: Load from API or local storage
})

// Save privacy settings
async function savePrivacySettings() {
  isSaving.value = true
  try {
    // TODO: Save to API
    await new Promise(resolve => setTimeout(resolve, 1000))

    toast.add({
      title: 'Privacy settings updated',
      description: 'Your privacy preferences have been saved',
      color: 'green'
    })
  } catch (error) {
    toast.add({
      title: 'Failed to save settings',
      description: 'Please try again',
      color: 'red'
    })
  } finally {
    isSaving.value = false
  }
}

const visibilityOptions = [
  { label: 'Everyone', value: 'everyone' },
  { label: 'My Contacts', value: 'contacts' },
  { label: 'Nobody', value: 'nobody' }
]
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
        <h1 class="text-2xl font-bold text-neutral-900 dark:text-white">Privacy Settings</h1>
      </div>

      <div class="space-y-6">
        <!-- Who Can See -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-eye" class="w-5 h-5" />
              <h2 class="text-lg font-semibold">Who Can See My Information</h2>
            </div>
          </template>

          <div class="space-y-6">
            <!-- Profile Photo -->
            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                Profile Photo
              </label>
              <USelectMenu
                v-model="whoCanSeeProfilePhoto"
                :options="visibilityOptions"
                option-attribute="label"
                value-attribute="value"
              />
            </div>

            <!-- About & Bio -->
            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                About & Bio
              </label>
              <USelectMenu
                v-model="whoCanSeeAbout"
                :options="visibilityOptions"
                option-attribute="label"
                value-attribute="value"
              />
            </div>

            <!-- Status -->
            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                Status Message
              </label>
              <USelectMenu
                v-model="whoCanSeeStatus"
                :options="visibilityOptions"
                option-attribute="label"
                value-attribute="value"
              />
            </div>

            <!-- Last Seen -->
            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                Last Seen
              </label>
              <USelectMenu
                v-model="whoCanSeeLastSeen"
                :options="visibilityOptions"
                option-attribute="label"
                value-attribute="value"
              />
              <p class="mt-2 text-xs text-neutral-500">
                If you don't share your Last Seen, you won't be able to see other people's Last Seen
              </p>
            </div>
          </div>
        </UCard>

        <!-- Activity Indicators -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-signal" class="w-5 h-5" />
              <h2 class="text-lg font-semibold">Activity Indicators</h2>
            </div>
          </template>

          <div class="space-y-4">
            <!-- Read Receipts -->
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-neutral-900 dark:text-white">Read Receipts</p>
                <p class="text-sm text-neutral-600 dark:text-neutral-400">
                  Let contacts know when you've read their messages
                </p>
              </div>
              <UToggle v-model="readReceipts" />
            </div>

            <!-- Typing Indicators -->
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-neutral-900 dark:text-white">Typing Indicators</p>
                <p class="text-sm text-neutral-600 dark:text-neutral-400">
                  Show when you're typing a message
                </p>
              </div>
              <UToggle v-model="typingIndicators" />
            </div>

            <!-- Online Status -->
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-neutral-900 dark:text-white">Online Status</p>
                <p class="text-sm text-neutral-600 dark:text-neutral-400">
                  Show when you're online
                </p>
              </div>
              <UToggle v-model="onlineStatus" />
            </div>
          </div>
        </UCard>

        <!-- Blocked Contacts -->
        <UCard>
          <template #header>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <UIcon name="i-heroicons-no-symbol" class="w-5 h-5" />
                <h2 class="text-lg font-semibold">Blocked Contacts</h2>
              </div>
              <UButton
                to="/settings/blocked"
                variant="ghost"
                size="sm"
              >
                Manage
              </UButton>
            </div>
          </template>

          <p class="text-sm text-neutral-600 dark:text-neutral-400">
            Blocked contacts can't call you or send you messages
          </p>
        </UCard>

        <!-- Save Button -->
        <UButton
          :loading="isSaving"
          color="violet"
          size="lg"
          block
          @click="savePrivacySettings"
        >
          Save Privacy Settings
        </UButton>
      </div>
    </div>
  </div>
</template>
